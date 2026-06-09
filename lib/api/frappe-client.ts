/* ---------------------------------------------------------------------------
 * SERVER-SIDE Frappe client. Talks to FRAPPE_BASE_URL (server-only env).
 * Never import this from a Client Component — browser code must use the
 * same-origin BFF proxy (/api/frappe) instead. See lib/api/browser-client.ts.
 * ------------------------------------------------------------------------- */

import { ApiError } from "./errors";

const BASE_URL = process.env.FRAPPE_BASE_URL ?? "http://localhost:8000";
const TIMEOUT_MS = Number(process.env.FRAPPE_API_TIMEOUT_MS ?? 20000);

export interface FrappeCallOptions {
  params?: Record<string, unknown>;
  body?: Record<string, unknown>;
  method?: "GET" | "POST";
  /** Forwarded Cookie header (for authenticated/session calls). */
  cookie?: string;
  /** Next.js fetch cache control. */
  revalidate?: number | false;
}

/** Unwrap Frappe's `{ message: ... }` envelope and our `{ ok, data, error }`. */
export function normalizeFrappeResponse<T>(raw: unknown): T {
  const message = (raw as { message?: unknown })?.message ?? raw;
  if (message && typeof message === "object" && "ok" in (message as object)) {
    const env = message as { ok: boolean; data?: T; error?: { code: string; message: string } };
    if (env.ok) return env.data as T;
    throw new ApiError(env.error?.code ?? "ERROR", env.error?.message ?? "خطایی رخ داد.");
  }
  // Plain Frappe responses (e.g. /api/method/login) — return as-is.
  return message as T;
}

function buildUrl(method: string, params?: Record<string, unknown>): string {
  const url = new URL(`/api/method/${method}`, BASE_URL);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function call<T>(method: string, opts: FrappeCallOptions = {}): Promise<T> {
  const httpMethod = opts.method ?? (opts.body ? "POST" : "GET");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.cookie) headers["Cookie"] = opts.cookie;
  if (httpMethod === "POST") headers["Content-Type"] = "application/json";

  try {
    const res = await fetch(buildUrl(method, httpMethod === "GET" ? opts.params : undefined), {
      method: httpMethod,
      headers,
      body: httpMethod === "POST" ? JSON.stringify(opts.body ?? opts.params ?? {}) : undefined,
      signal: controller.signal,
      cache: opts.revalidate === false ? "no-store" : undefined,
      next: typeof opts.revalidate === "number" ? { revalidate: opts.revalidate } : undefined,
    });

    const text = await res.text();
    let json: unknown = undefined;
    try {
      json = text ? JSON.parse(text) : undefined;
    } catch {
      json = undefined;
    }

    if (!res.ok) {
      // Surface our enveloped error if present; otherwise a generic coded error.
      try {
        return normalizeFrappeResponse<T>(json);
      } catch (e) {
        if (e instanceof ApiError) throw e;
        throw new ApiError(`HTTP_${res.status}`, "خطا در ارتباط با سرور.");
      }
    }
    return normalizeFrappeResponse<T>(json);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError("TIMEOUT", "ارتباط با سرور بیش از حد طول کشید.");
    }
    throw new ApiError("NETWORK_ERROR", "خطا در ارتباط با سرور.");
  } finally {
    clearTimeout(timer);
  }
}

export function frappeGet<T>(
  method: string,
  params?: Record<string, unknown>,
  opts: Omit<FrappeCallOptions, "params" | "method" | "body"> = {},
): Promise<T> {
  return call<T>(method, { ...opts, params, method: "GET" });
}

export function frappePost<T>(
  method: string,
  body?: Record<string, unknown>,
  opts: Omit<FrappeCallOptions, "body" | "method"> = {},
): Promise<T> {
  return call<T>(method, { ...opts, body, method: "POST" });
}

export { BASE_URL as FRAPPE_BASE_URL };
