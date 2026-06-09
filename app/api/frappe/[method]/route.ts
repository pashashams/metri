/* ---------------------------------------------------------------------------
 * Same-origin BFF proxy for browser → Frappe calls. The browser hits
 * /api/frappe/<dotted.method>; this handler forwards the request (with the
 * session cookie) to Frappe server-side and returns our { ok, data, error }
 * envelope. FRAPPE_BASE_URL never reaches the browser.
 * ------------------------------------------------------------------------- */

import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.FRAPPE_BASE_URL ?? "http://localhost:8000";
const TIMEOUT_MS = Number(process.env.FRAPPE_API_TIMEOUT_MS ?? 20000);

export const dynamic = "force-dynamic";

async function forward(
  req: NextRequest,
  method: string,
  httpMethod: "GET" | "POST",
): Promise<NextResponse> {
  const url = new URL(`/api/method/${method}`, BASE_URL);
  if (httpMethod === "GET") {
    req.nextUrl.searchParams.forEach((v, k) => url.searchParams.set(k, v));
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  const cookie = req.headers.get("cookie");
  if (cookie) headers["Cookie"] = cookie;

  let body: string | undefined;
  if (httpMethod === "POST") {
    headers["Content-Type"] = "application/json";
    body = await req.text();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const upstream = await fetch(url.toString(), {
      method: httpMethod,
      headers,
      body,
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

export function GET(req: NextRequest, { params }: { params: { method: string } }) {
  return forward(req, params.method, "GET");
}

export function POST(req: NextRequest, { params }: { params: { method: string } }) {
  return forward(req, params.method, "POST");
}
