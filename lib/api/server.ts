/* ---------------------------------------------------------------------------
 * Server-side data loaders for Server Components. Public loaders are cached
 * (ISR); authenticated loaders forward the request's cookies to Frappe.
 * ------------------------------------------------------------------------- */

import { cookies } from "next/headers";

import { ENDPOINTS } from "./endpoints";
import { frappeGet, frappePost } from "./frappe-client";
import type {
  ApiProjectCard,
  AuthMe,
  HomepageData,
  Paginated,
  ProjectDetailData,
} from "./types";

function cookieHeader(): string | undefined {
  const all = cookies().getAll();
  if (!all.length) return undefined;
  return all.map((c) => `${c.name}=${c.value}`).join("; ");
}

/* ------------------------------ Public ----------------------------------- */

export function getHomepageData(): Promise<HomepageData> {
  return frappeGet<HomepageData>(ENDPOINTS.public.homepage, {}, { revalidate: 60 });
}

export function listPublicProjects(
  params: Record<string, unknown> = {},
): Promise<Paginated<ApiProjectCard>> {
  return frappeGet<Paginated<ApiProjectCard>>(ENDPOINTS.public.listProjects, params, {
    revalidate: 60,
  });
}

export function getPublicProjectDetail(slug: string): Promise<ProjectDetailData> {
  return frappeGet<ProjectDetailData>(ENDPOINTS.public.projectDetail, { slug }, { revalidate: 60 });
}

/* --------------------------- Authenticated ------------------------------- */

export function getAuthMe(): Promise<AuthMe> {
  return frappeGet<AuthMe>(ENDPOINTS.auth.me, {}, { cookie: cookieHeader(), revalidate: false });
}

export function authedGet<T>(method: string, params?: Record<string, unknown>): Promise<T> {
  return frappeGet<T>(method, params, { cookie: cookieHeader(), revalidate: false });
}

export function authedPost<T>(method: string, body?: Record<string, unknown>): Promise<T> {
  return frappePost<T>(method, body, { cookie: cookieHeader(), revalidate: false });
}
