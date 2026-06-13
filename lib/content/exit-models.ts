/* ---------------------------------------------------------------------------
 * General explanation of the exit models possible in fractional real-estate
 * investment. The backend has no per-project exit-model field yet, so this is
 * presented as a general, informational section on every project dossier —
 * NOT a per-project guarantee. The applicable model for a specific project is
 * stated in that project's documents.
 * ------------------------------------------------------------------------- */

export interface ExitModel {
  key: string;
  title: string;
  description: string;
}

export const EXIT_MODELS: readonly ExitModel[] = [
  {
    key: "final_sale",
    title: "فروش نهایی",
    description: "پس از تکمیل پروژه، ملک فروخته و سود حاصل میان مالکان متری تقسیم می‌شود.",
  },
  {
    key: "rental_income",
    title: "درآمد اجاره",
    description: "در پروژه‌های اجاری، درآمد اجاره به‌صورت دوره‌ای میان مالکان توزیع می‌شود.",
  },
  {
    key: "buyback",
    title: "بازخرید",
    description: "در صورت پیش‌بینی در قرارداد، سهم متری می‌تواند توسط مجری یا پلتفرم بازخرید شود.",
  },
  {
    key: "secondary_market",
    title: "بازار ثانویه",
    description: "فروش سهم متری به سرمایه‌گذار دیگر از طریق بازار ثانویه، در صورت وجود خریدار.",
  },
  {
    key: "cash_settlement",
    title: "تسویهٔ نقدی",
    description: "تسویهٔ ارزش سهم به‌صورت نقدی بر اساس شرایط و ارزش‌گذاری اعلام‌شدهٔ پروژه.",
  },
];

export const EXIT_MODELS_NOTE =
  "مدل خروج قابل‌اجرا برای هر پروژه در اسناد همان پروژه مشخص می‌شود. وجود این مدل‌ها به‌معنای تضمین نقدشوندگی فوری یا بازده مشخص نیست.";
