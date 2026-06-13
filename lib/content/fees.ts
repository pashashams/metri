/* ---------------------------------------------------------------------------
 * Page-level copy for /fees. The fee rows + math live in lib/fees/* so the
 * schedule stays a single source of truth across page, preview and receipt.
 * ------------------------------------------------------------------------- */

export const FEES_INTRO = {
  eyebrow: "شفافیت کامل هزینه‌ها",
  title: "کارمزدها و هزینه‌ها",
  description:
    "پیش از هر تصمیم، باید بدانید چه هزینه‌ای می‌پردازید. در ادامه، فهرست کامل کارمزدهای متری به‌همراه نمونهٔ محاسبه آمده است.",
} as const;

/**
 * Honest framing of current state vs. policy schedule. The only fee applied to
 * transactions today is the purchase fee, which is currently ۰. Everything
 * else is the published schedule for the future, clearly marked «به‌زودی».
 */
export const FEES_MVP_NOTE =
  "در حال حاضر تنها کارمزدی که هنگام خرید اعمال می‌شود «کارمزد خرید» است و این مبلغ صفر در نظر گرفته شده است. سایر موارد، ساختار کارمزدی برنامه‌ریزی‌شده برای آینده است که با برچسب «به‌زودی» مشخص شده و هنوز از شما دریافت نمی‌شود.";

export interface FeeExample {
  key: string;
  title: string;
  /** Investment amount in Toman used in the worked example. */
  amount: number;
  pricePerMeter: number;
  note: string;
}

/** Worked purchase examples rendered with the shared fee helpers. */
export const FEE_EXAMPLES: readonly FeeExample[] = [
  {
    key: "small",
    title: "خرید با مبلغ کوچک",
    amount: 10_000_000,
    pricePerMeter: 50_000_000,
    note: "نمونه‌ای از ورود با مبلغ کوچک به یک پروژه.",
  },
  {
    key: "medium",
    title: "خرید متوسط",
    amount: 100_000_000,
    pricePerMeter: 50_000_000,
    note: "نمونه‌ای از یک سرمایه‌گذاری متوسط.",
  },
] as const;
