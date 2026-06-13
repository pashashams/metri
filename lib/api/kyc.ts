/* ---------------------------------------------------------------------------
 * Normalized KYC state — the single source for KYC labels, copy and gating on
 * the frontend. Maps the backend status to the five product states.
 *
 * The backend get_kyc_status now returns an authoritative `state`; use that
 * where available. normalizeKycState() is the fallback for places that only
 * have the raw status string (e.g. auth.me / dashboard summary).
 * ------------------------------------------------------------------------- */

export type KycState = "not_started" | "pending" | "verified" | "rejected" | "needs_update";

/**
 * Map a raw backend status to a KycState.
 * - "Approved"     → verified
 * - "Rejected"     → rejected
 * - "Needs Update" → needs_update
 * - "Pending"      → pending
 * - null / unknown → not_started
 *
 * Note: from a raw status alone we can't tell "Pending with no submission"
 * (not_started) from "Pending in review"; the backend `state` field makes that
 * distinction. Here, raw "Pending" reads as pending.
 */
export function normalizeKycState(raw: string | null | undefined): KycState {
  switch (raw) {
    case "Approved":
      return "verified";
    case "Rejected":
      return "rejected";
    case "Needs Update":
      return "needs_update";
    case "Pending":
      return "pending";
    default:
      return "not_started";
  }
}

export interface KycStateMeta {
  label: string;
  message: string;
  tone: "success" | "warning" | "muted" | "neutral";
  /** Only `verified` may invest / withdraw. */
  isVerified: boolean;
}

export const KYC_STATE_META: Record<KycState, KycStateMeta> = {
  not_started: {
    label: "احراز هویت نشده",
    message: "احراز هویت شما تکمیل نشده است.",
    tone: "muted",
    isVerified: false,
  },
  pending: {
    label: "در حال بررسی",
    message: "احراز هویت در حال بررسی است.",
    tone: "warning",
    isVerified: false,
  },
  verified: {
    label: "تأییدشده",
    message: "احراز هویت تأیید شده است.",
    tone: "success",
    isVerified: true,
  },
  needs_update: {
    label: "نیازمند اصلاح",
    message: "اطلاعات احراز هویت نیاز به اصلاح دارد.",
    tone: "warning",
    isVerified: false,
  },
  rejected: {
    label: "رد شده",
    message: "احراز هویت رد شده است.",
    tone: "warning",
    isVerified: false,
  },
};

/** Fields required to complete identity verification (shown in the explainer). */
export const KYC_REQUIRED_FIELDS: readonly string[] = [
  "نام و نام خانوادگی",
  "شماره موبایل",
  "کد ملی",
  "تاریخ تولد",
  "شماره شبا (IBAN)",
  "تطابق مالکیت حساب بانکی با هویت شما",
] as const;

export function isKycVerified(state: KycState): boolean {
  return KYC_STATE_META[state].isVerified;
}
