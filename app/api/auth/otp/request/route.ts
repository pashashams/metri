/* ---------------------------------------------------------------------------
 * OTP request proxy. Forwards { phone, purpose } to the Frappe whitelisted
 * method server-side and returns our { ok, data, error } envelope. The client
 * IP and user-agent are forwarded so the backend can rate-limit and audit.
 * MeliPayamak credentials live only on the backend and never reach the browser.
 * ------------------------------------------------------------------------- */

import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.FRAPPE_BASE_URL ?? "http://localhost:8000";
const TIMEOUT_MS = Number(process.env.FRAPPE_API_TIMEOUT_MS ?? 20000);
const METHOD = "melkmetri_core.api.auth_otp.request_otp";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let payload: { phone?: string; purpose?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_PHONE", message: "شماره موبایل واردشده معتبر نیست." } },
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
  try {
    const upstream = await fetch(new URL(`/api/method/${METHOD}`, BASE_URL).toString(), {
      method: "POST",
      headers,
      body: JSON.stringify({ phone: payload.phone ?? "", purpose: payload.purpose ?? "Login" }),
      signal: controller.signal,
      cache: "no-store",
    });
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
    return NextResponse.json(envelope, { status: 200 });
  } catch (err) {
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
  } finally {
    clearTimeout(timer);
  }
}
