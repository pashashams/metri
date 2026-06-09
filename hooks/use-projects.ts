"use client";

import { frappeGet } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { ApiProjectCard, HomepageData, Paginated, ProjectDetailData } from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export function useHomepageData() {
  return useApiData<HomepageData>(() => frappeGet<HomepageData>(ENDPOINTS.public.homepage), []);
}

export function useProjects(params: Record<string, unknown> = {}) {
  const key = JSON.stringify(params);
  return useApiData<Paginated<ApiProjectCard>>(
    () => frappeGet<Paginated<ApiProjectCard>>(ENDPOINTS.public.listProjects, params),
    [key],
  );
}

export function useProjectDetail(slug: string | null) {
  return useApiData<ProjectDetailData>(
    () =>
      slug
        ? frappeGet<ProjectDetailData>(ENDPOINTS.public.projectDetail, { slug })
        : Promise.reject(new Error("no slug")),
    [slug ?? ""],
  );
}
