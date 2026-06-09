"use client";

import { frappeGet, frappePost } from "@/lib/api/browser-client";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type { InvestorProfile } from "@/lib/api/types";

import { useApiData } from "./use-api-data";

export function useProfile() {
  return useApiData<InvestorProfile>(() => frappeGet<InvestorProfile>(ENDPOINTS.profile.get), []);
}

export function useKycStatus() {
  return useApiData<{ kycStatus: string; latestVerification: unknown }>(
    () => frappeGet(ENDPOINTS.profile.kycStatus),
    [],
  );
}

/** Only backend-permitted fields are accepted; others are ignored server-side. */
export function updateProfile(fields: {
  mobile?: string;
  email?: string;
  bank_account_number?: string;
  iban?: string;
  risk_acceptance?: 0 | 1;
}) {
  return frappePost<{ profile: InvestorProfile; updatedFields: string[] }>(
    ENDPOINTS.profile.update,
    fields,
  );
}
