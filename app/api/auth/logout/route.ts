/* ---------------------------------------------------------------------------
 * Logout proxy. Ends the Frappe session and clears session cookies on this
 * origin.
 * ------------------------------------------------------------------------- */

import { NextRequest, NextResponse } from "next/server";

const BASE_URL = process.env.FRAPPE_BASE_URL ?? "http://localhost:8000";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const cookie = req.headers.get("cookie") ?? "";
  try {
    await fetch(new URL("/api/method/logout", BASE_URL).toString(), {
      method: "GET",
      headers: { Cookie: cookie, Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    /* best-effort */
  }

  const res = NextResponse.json({ ok: true, data: { authenticated: false }, message: "" });
  for (const name of ["sid", "system_user", "full_name", "user_id", "user_image"]) {
    res.cookies.set(name, "", { maxAge: 0, path: "/" });
  }
  return res;
}
