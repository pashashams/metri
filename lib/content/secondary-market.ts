/* ---------------------------------------------------------------------------
 * Secondary-market copy and the realistic sell lifecycle. Frontend-owned.
 *
 * Selling a fractional share is NOT instant — it depends on a buyer. The
 * settlement-time text below is deliberately configurable copy, not a hard
 * promise. The happy-path stages map onto the backend Secondary Market Order
 * statuses (Open / Partially Filled / Filled) and Ownership Lot statuses
 * (Active / Listed For Sale / Sold); the richer labels are presentational.
 * ------------------------------------------------------------------------- */

/** Configurable estimate — NOT a guarantee. Edit copy here as policy evolves. */
export const SETTLEMENT_ESTIMATE_COPY =
  "پس از یافتن خریدار، تسویه معمولاً طی چند روز کاری انجام می‌شود. این مدت تضمین‌شده نیست و به شرایط بازار بستگی دارد.";

export const LIQUIDITY_WARNING_COPY =
  "فروش سهم متری آنی نیست و به وجود خریدار در بازار ثانویه بستگی دارد. نقدشوندگی فوری تضمین نمی‌شود و قیمت نهایی بر اساس عرضه و تقاضا تعیین می‌شود.";

export interface SellStage {
  key: string;
  label: string;
  description: string;
}

/** The realistic happy-path stages of selling a fractional share. */
export const SELL_LIFECYCLE: readonly SellStage[] = [
  { key: "available", label: "قابل فروش", description: "سهم متری شما آزاد و آمادهٔ ثبت درخواست فروش است." },
  { key: "sell_requested", label: "ثبت درخواست فروش", description: "سفارش فروش شما در بازار ثانویه ثبت می‌شود." },
  { key: "waiting_for_buyer", label: "در انتظار خریدار", description: "سفارش تا یافتن خریدار در بازار نمایش داده می‌شود." },
  { key: "settlement_pending", label: "در حال تسویه", description: "خریدار پیدا شده و معامله در حال تسویه است." },
  { key: "settled", label: "تسویه‌شده", description: "مبلغ فروش به کیف پول شما واریز می‌شود." },
];

export const SELL_LIFECYCLE_NOTE =
  "در صورت انصراف پیش از یافتن خریدار، می‌توانید سفارش فروش را لغو کنید. سهمی که در سفارش فروش قرار دارد تا زمان تسویه یا لغو، قفل می‌شود.";

/** Backend market-order status → richer Persian lifecycle label. */
export const MARKET_ORDER_STATUS_FA: Record<string, string> = {
  Open: "در انتظار خریدار",
  "Partially Filled": "در حال معامله",
  Filled: "فروخته‌شده",
  Cancelled: "لغو شده",
  Expired: "منقضی‌شده",
  Executed: "اجرا شده",
};
