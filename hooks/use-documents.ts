"use client";

import { frappeGet } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { ApiDocument } from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export function useUserDocuments() {
  return useApiData<{ items: ApiDocument[] }>(
    () => frappeGet<{ items: ApiDocument[] }>(ENDPOINTS.documents.listUser),
    [],
  );
}

export function useProjectDocuments(project: string | null) {
  return useApiData<{ items: ApiDocument[] }>(
    () =>
      project
        ? frappeGet<{ items: ApiDocument[] }>(ENDPOINTS.documents.listProject, { project })
        : Promise.resolve({ items: [] }),
    [project ?? ""],
  );
}
