/* ---------------------------------------------------------------------------
 * Single source of truth for the platform fee schedule (نرخنامهٔ کارمزدها).
 *
 * This is *published policy* content owned by the frontend. It powers the
 * public /fees page, the pre-purchase fee preview, and the receipt labels so
 * the same names and rates appear everywhere.
 *
 * IMPORTANT — backend remains authoritative for what is actually charged.
 * The backend's investment_service currently computes `platform_fee = 0`, so
 * `create_investment_order` returns `amountBreakdown.payableAmount === gross`.
 * The invest flow MUST display the backend `amountBreakdown` as the real
 * charged amount; this config only describes the fee *policy* and provides
 * helpers for illustrative previews. Never present a config rate as a charge
 * that contradicts the backend response.
 * ------------------------------------------------------------------------- */

import { faNum } from "@/lib/utils";

export type FeeBasis = "percentage" | "fixed" | "passthrough";

/**
 * - active:      charged today, per the rate below.
 * - waived:      part of the schedule but currently ۰ (e.g. purchase fee).
 * - planned:     defined policy; the backend flow is not live yet.
 * - passthrough: the real third-party cost (notary/tax) is passed through.
 */
export type FeeStatus = "active" | "waived" | "planned" | "passthrough";

export interface FeeRule {
  key: string;
  /** Persian display label used on the page, preview and receipt. */
  label: string;
  /** One-line summary for cards. */
  short: string;
  /** Fuller explanation. */
  description: string;
  basis: FeeBasis;
  /**
   * Percentage → fraction (0.005 = ۰.۵٪). Fixed → Toman amount.
   * Passthrough/variable → null.
   */
  rate: number | null;
  /** Optional caps for percentage fees, in Toman. */
  min?: number;
  max?: number;
  status: FeeStatus;
  /** When this fee applies, in plain Persian. */
  appliesAt: string;
}

export const FEE_RULES: readonly FeeRule[] = [
  {
    key: "purchase",
    label: "کارمزد خرید",
    short: "هنگام خرید متری در یک پروژه",
    description:
      "کارمزدی که هنگام ثبت سفارش خرید متری از یک پروژه محاسبه می‌شود. در حال حاضر این کارمزد برای سرمایه‌گذاران صفر در نظر گرفته شده است.",
    basis: "percentage",
    rate: 0,
    status: "waived",
    appliesAt: "هنگام تأیید سفارش خرید",
  },
  {
    key: "secondary_sale",
    label: "کارمزد فروش در بازار ثانویه",
    short: "هنگام فروش سهم متری به سرمایه‌گذار دیگر",
    description:
      "هنگام فروش سهم متری خود از طریق بازار ثانویه، درصدی از مبلغ معامله به‌عنوان کارمزد فروش محاسبه می‌شود. این کارمزد تنها در صورت انجام معامله دریافت می‌شود.",
    basis: "percentage",
    rate: 0.005,
    status: "planned",
    appliesAt: "هنگام انجام معاملهٔ فروش",
  },
  {
    key: "withdrawal",
    label: "کارمزد برداشت",
    short: "هنگام برداشت موجودی کیف پول به حساب بانکی",
    description:
      "هزینهٔ انتقال وجه از کیف پول ریالی به حساب بانکی شما. این مبلغ شامل هزینهٔ تسویهٔ بانکی است و برای هر درخواست برداشت یک‌بار محاسبه می‌شود.",
    basis: "fixed",
    rate: 12_000,
    status: "planned",
    appliesAt: "هنگام ثبت درخواست برداشت",
  },
  {
    key: "ownership_transfer",
    label: "کارمزد انتقال مالکیت",
    short: "هنگام انتقال سهم متری به شخص دیگر",
    description:
      "در صورت انتقال مالکیت سهم متری به شخص دیگر خارج از سازوکار بازار ثانویه، کارمزد انتقال مالکیت محاسبه می‌شود.",
    basis: "percentage",
    rate: 0.003,
    status: "planned",
    appliesAt: "هنگام ثبت درخواست انتقال",
  },
  {
    key: "management",
    label: "کارمزد مدیریت پروژه",
    short: "از محل سود یا درآمد تحقق‌یافتهٔ پروژه",
    description:
      "کارمزد مدیریت تنها از محل سود یا درآمد تحقق‌یافتهٔ هر پروژه (مانند درآمد اجاره یا سود فروش نهایی) و پس از تقسیم سود محاسبه می‌شود؛ نه از اصل سرمایهٔ شما.",
    basis: "percentage",
    rate: 0.02,
    status: "planned",
    appliesAt: "هنگام تقسیم سود یا درآمد پروژه",
  },
  {
    key: "legal_documentation",
    label: "هزینهٔ حقوقی و اسناد",
    short: "هزینهٔ واقعی تنظیم و نگهداری اسناد",
    description:
      "هزینه‌های مربوط به تنظیم قرارداد، استعلام و نگهداری اسناد حقوقی پروژه. این هزینه‌ها بر اساس هزینهٔ واقعی هر پروژه تعیین و به‌صورت شفاف در اسناد پروژه اعلام می‌شود.",
    basis: "passthrough",
    rate: null,
    status: "passthrough",
    appliesAt: "بر اساس اسناد هر پروژه",
  },
  {
    key: "official_costs",
    label: "مالیات و هزینه‌های ثبتی و دفترخانه",
    short: "هزینه‌های رسمی و قانونی، در صورت وجود",
    description:
      "مالیات، هزینه‌های دفترخانه و ثبت رسمی در صورت تعلق، بر اساس مقررات جاری و هزینهٔ واقعی محاسبه و عیناً منتقل می‌شود. متری از این محل درآمدی کسب نمی‌کند.",
    basis: "passthrough",
    rate: null,
    status: "passthrough",
    appliesAt: "بر اساس مقررات و مرحلهٔ پروژه",
  },
] as const;

/** General disclaimer shown alongside the schedule and in previews. */
export const FEE_DISCLAIMER =
  "کارمزدهای دقیق هر تراکنش پیش از تأیید نهایی به شما نمایش داده می‌شود و در رسید تراکنش درج می‌گردد. ارقام این جدول جنبهٔ اطلاع‌رسانی دارد و ممکن است بر اساس نوع پروژه و مقررات تغییر کند.";

/** Convenience lookups used by the preview/receipt helpers. */
export const FEE_BY_KEY: Record<string, FeeRule> = Object.fromEntries(
  FEE_RULES.map((r) => [r.key, r]),
);

/** Format a rate fraction (0.005) as a Persian percentage («۰.۵٪»). */
export function faRate(rate: number): string {
  const pct = rate * 100;
  const digits = Number.isInteger(pct) ? 0 : 1;
  return `${faNum(pct, digits)}٪`;
}
