/* ---------------------------------------------------------------------------
 * Login proxy. Forwards credentials to Frappe's standard /api/method/login and
 * relays the session Set-Cookie headers back to the browser on this origin.
 * Passwords are never stored; only the httpOnly session cookie is set by Frappe.
 * ------------------------------------------------------------------------- */

import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.FRAPPE_BASE_URL ?? "http://localhost:8000";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let payload: { usr?: string; pwd?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "BAD_REQUEST", message: "نام کاربری و رمز عبور را وارد کنید." } },
      { status: 200 },
    );
  }
  if (!payload.usr || !payload.pwd) {
    return NextResponse.json(
      { ok: false, error: { code: "BAD_REQUEST", message: "نام کاربری و رمز عبور را وارد کنید." } },
      { status: 200 },
    );
  }

  let upstream: Response;
  try {
    upstream = await fetch(new URL("/api/method/login", BASE_URL).toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ usr: payload.usr, pwd: payload.pwd }),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "NETWORK_ERROR", message: "خطا در ارتباط با سرور." } },
      { status: 200 },
    );
  }

  if (!upstream.ok) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_CREDENTIALS", message: "نام کاربری یا رمز عبور نادرست است." } },
      { status: 200 },
    );
  }

  const res = NextResponse.json({ ok: true, data: { authenticated: true }, message: "" }, { status: 200 });
  // Relay Frappe's session cookies to the browser on this origin.
  const headers = upstream.headers as Headers & { getSetCookie?: () => string[] };
  const setCookies = headers.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    res.headers.append("Set-Cookie", cookie);
  }
  return res;
}
