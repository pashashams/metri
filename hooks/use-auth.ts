"use client";

import { frappeGet } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { AuthMe } from "@/lib/api/types";

import { useApiData } from "./use-api-data";

/** Current session info. `data.isAuthenticated` distinguishes guest vs. user. */
export function useAuth() {
  return useApiData<AuthMe>(() => frappeGet<AuthMe>(ENDPOINTS.auth.me), []);
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
}
