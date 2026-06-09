/* ---------------------------------------------------------------------------
 * BROWSER-SIDE API client. Calls the same-origin BFF proxy (/api/frappe/...),
 * which forwards the session cookie to Frappe server-side. The browser never
 * sees FRAPPE_BASE_URL. The proxy returns our { ok, data, error } envelope.
 * ------------------------------------------------------------------------- */

"use client";

import { ApiError } from "./errors";

type Envelope<T> = { ok: boolean; data?: T; message?: string; error?: { code: string; message: string } };

async function callProxy<T>(
  method: string,
  opts: { params?: Record<string, unknown>; body?: Record<string, unknown>; httpMethod: "GET" | "POST" },
): Promise<T> {
  let path = `/api/frappe/${method}`;
  if (opts.httpMethod === "GET" && opts.params) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(opts.params)) {
      if (v === undefined || v === null || v === "") continue;
      qs.set(k, String(v));
    }
    const s = qs.toString();
    if (s) path += `?${s}`;
  }

  let res: Response;
  try {
    res = await fetch(path, {
      method: opts.httpMethod,
      headers: opts.httpMethod === "POST" ? { "Content-Type": "application/json" } : undefined,
      body: opts.httpMethod === "POST" ? JSON.stringify(opts.body ?? {}) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("NETWORK_ERROR", "خطا در ارتباط با سرور.");
  }

  let env: Envelope<T>;
  try {
    env = (await res.json()) as Envelope<T>;
  } catch {
    throw new ApiError("INVALID_RESPONSE", "پاسخ نامعتبر از سرور.");
  }

  if (env && env.ok) return env.data as T;
  throw new ApiError(env?.error?.code ?? `HTTP_${res.status}`, env?.error?.message ?? "خطایی رخ داد.");
}

export function frappeGet<T>(method: string, params?: Record<string, unknown>): Promise<T> {
  return callProxy<T>(method, { params, httpMethod: "GET" });
}

export function frappePost<T>(method: string, body?: Record<string, unknown>): Promise<T> {
  return callProxy<T>(method, { body, httpMethod: "POST" });
}
