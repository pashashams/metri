/* ---------------------------------------------------------------------------
 * OTP verify proxy. Forwards { phone, code } to the Frappe whitelisted method
 * server-side. On success the backend creates the login session and emits the
 * `sid` Set-Cookie — this route relays those cookies to the browser on this
 * origin (the generic /api/frappe proxy intentionally does not). Mirrors the
 * password-login route's cookie relay.
 * ------------------------------------------------------------------------- */

import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.FRAPPE_BASE_URL ?? "http://localhost:8000";
const TIMEOUT_MS = Number(process.env.FRAPPE_API_TIMEOUT_MS ?? 20000);
const METHOD = "melkmetri_core.api.auth_otp.verify_otp";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let payload: { phone?: string; code?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "OTP_INVALID", message: "کد واردشده معتبر نیست یا منقضی شده است." } },
      { status: 200 },
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const xff = req.headers.get("x-forwarded-for");
  if (xff) headers["X-Forwarded-For"] = xff;
  const ua = req.headers.get("user-agent");
  if (ua) headers["User-Agent"] = ua;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let upstream: Response;
  try {
    upstream = await fetch(new URL(`/api/method/${METHOD}`, BASE_URL).toString(), {
      method: "POST",
      headers,
      body: JSON.stringify({ phone: payload.phone ?? "", code: payload.code ?? "" }),
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (err) {
    clearTimeout(timer);
    const isTimeout = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: isTimeout ? "TIMEOUT" : "NETWORK_ERROR",
          message: isTimeout ? "ارتباط با سرور بیش از حد طول کشید." : "خطا در ارتباط با سرور.",
        },
      },
      { status: 200 },
    );
  }
  clearTimeout(timer);

  const text = await upstream.text();
  let json: unknown;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    json = undefined;
  }
  const envelope =
    (json as { message?: unknown })?.message ??
    json ?? { ok: false, error: { code: "INVALID_RESPONSE", message: "پاسخ نامعتبر از سرور." } };

  const res = NextResponse.json(envelope, { status: 200 });
  // Relay the Frappe session cookie(s) set on successful verify/login.
  const upstreamHeaders = upstream.headers as Headers & { getSetCookie?: () => string[] };
  const setCookies = upstreamHeaders.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    res.headers.append("Set-Cookie", cookie);
  }
  return res;
}
