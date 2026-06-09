"use client";

import { frappeGet } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { ApiReport } from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export function useUserReports() {
  return useApiData<{ items: ApiReport[] }>(
    () => frappeGet<{ items: ApiReport[] }>(ENDPOINTS.reports.listUser),
    [],
  );
}

export function useProjectReports(project: string | null) {
  return useApiData<{ items: ApiReport[] }>(
    () =>
      project
        ? frappeGet<{ items: ApiReport[] }>(ENDPOINTS.reports.listProject, { project })
        : Promise.resolve({ items: [] }),
    [project ?? ""],
  );
}
