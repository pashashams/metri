/* ---------------------------------------------------------------------------
 * Structured content for the public /licenses (مجوزها و اعتماد) page.
 * Frontend-owned copy. Placeholder items are clearly marked as «در حال
 * دریافت/به‌روزرسانی» so nothing reads as a claim that isn't backed yet.
 * ------------------------------------------------------------------------- */

export const LICENSES_INTRO = {
  eyebrow: "اعتماد و شفافیت",
  title: "مجوزها و چارچوب حقوقی",
  description:
    "اعتماد شما پایهٔ کار ماست. در این صفحه چارچوب حقوقی، اقدامات حفاظتی و وضعیت مجوزهای متری را شفاف اعلام می‌کنیم.",
} as const;

export type LicenseStatus = "active" | "in_progress";

export interface TrustItem {
  key: string;
  title: string;
  body: string;
  status: LicenseStatus;
}

/**
 * Operational trust items. Marked `in_progress` where a credential is being
 * obtained — keep these honest; do not flip to `active` without a real basis.
 */
export const TRUST_ITEMS: readonly TrustItem[] = [
  {
    key: "legal-review",
    title: "بررسی حقوقی پروژه‌ها",
    body: "هر پروژه پیش از عرضه از نظر مالکیت، مجوزهای ساخت و وضعیت حقوقی ارزیابی می‌شود و اسناد مرتبط در صفحهٔ پروژه در دسترس قرار می‌گیرد.",
    status: "active",
  },
  {
    key: "ownership-record",
    title: "ثبت مالکیت",
    body: "سهم متری هر سرمایه‌گذار به‌صورت شفاف ثبت و در پنل کاربری قابل پیگیری است.",
    status: "active",
  },
  {
    key: "data-security",
    title: "حفاظت از اطلاعات",
    body: "اطلاعات هویتی و مالی شما تنها برای احراز هویت و انجام تراکنش‌ها استفاده می‌شود و دسترسی به اسناد تنها از طریق حساب کاربری شما امکان‌پذیر است.",
    status: "active",
  },
  {
    key: "platform-license",
    title: "مجوز فعالیت پلتفرم",
    body: "وضعیت مجوزهای رسمی فعالیت در حال تکمیل و به‌روزرسانی است و به‌محض نهایی‌شدن، در همین صفحه منتشر می‌شود.",
    status: "in_progress",
  },
];

export interface LegalEntity {
  label: string;
  value: string;
}

/** Public-facing legal/registration details. Update as credentials finalize. */
export const LEGAL_ENTITY: readonly LegalEntity[] = [
  { label: "نام پلتفرم", value: "متری" },
  { label: "حوزهٔ فعالیت", value: "سرمایه‌گذاری متری در پروژه‌های ملکی" },
  { label: "پشتیبانی", value: "۰۲۱-۹۱۰۰۸۰۸۰" },
];
