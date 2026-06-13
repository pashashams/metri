/* ---------------------------------------------------------------------------
 * Fee calculation helpers, derived from the published schedule in fee-config.
 *
 * Used for *illustrative* previews (fees page examples, pre-purchase preview).
 * The invest flow reconciles these against the backend `amountBreakdown`, which
 * is always the authoritative charged amount — see fee-config notes.
 * ------------------------------------------------------------------------- */

import { FEE_BY_KEY, type FeeRule, faRate } from "@/lib/fees/fee-config";
import { faNum } from "@/lib/utils";

function ruleAmount(rule: FeeRule | undefined, base: number): number {
  if (!rule) return 0;
  if (rule.basis === "percentage" && rule.rate != null) {
    let fee = base * rule.rate;
    if (rule.min != null) fee = Math.max(fee, rule.min);
    if (rule.max != null) fee = Math.min(fee, rule.max);
    return Math.round(fee);
  }
  if (rule.basis === "fixed" && rule.rate != null) return rule.rate;
  return 0; // passthrough / variable → not computable here
}

/** Purchase fee for a gross amount (currently ۰ to match the backend). */
export function purchaseFee(grossToman: number): number {
  return ruleAmount(FEE_BY_KEY.purchase, grossToman);
}

/** Secondary-market sale fee for a trade amount. */
export function saleFee(tradeToman: number): number {
  return ruleAmount(FEE_BY_KEY.secondary_sale, tradeToman);
}

/** Fixed withdrawal fee per request. */
export function withdrawalFee(): number {
  return ruleAmount(FEE_BY_KEY.withdrawal, 0);
}

export interface PurchaseBreakdown {
  meters: number;
  pricePerMeter: number;
  gross: number;
  fee: number;
  payable: number;
}

/**
 * Build an illustrative purchase breakdown. Mirrors the backend shape
 * (gross / platformFee / payable) so the invest flow can swap in the real
 * `amountBreakdown` without changing the UI.
 */
export function buildPurchaseBreakdown(meters: number, pricePerMeter: number): PurchaseBreakdown {
  const gross = Math.round(meters * pricePerMeter);
  const fee = purchaseFee(gross);
  return { meters, pricePerMeter, gross, fee, payable: gross + fee };
}

/** Human-readable rate label for a fee rule (e.g. «۰.۵٪» or «بر اساس هزینهٔ واقعی»). */
export function feeRateLabel(rule: FeeRule): string {
  if (rule.basis === "percentage" && rule.rate != null) return faRate(rule.rate);
  if (rule.basis === "fixed" && rule.rate != null) return `${faNum(rule.rate)} تومان`;
  return "بر اساس هزینهٔ واقعی";
}
