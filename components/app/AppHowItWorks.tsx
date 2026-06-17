import Link from "next/link";
import { Search, Ruler, FileText, ArrowLeft, type LucideIcon } from "lucide-react";

interface Step {
  icon: LucideIcon;
  title: string;
  body: string;
  cta: string;
  href: string;
}

const STEPS: Step[] = [
  { icon: Search, title: "پروژه را انتخاب کنید", body: "از میان پروژه‌های بررسی‌شده، ملک مورد نظر را انتخاب کنید.", cta: "پروژه‌ها", href: "/app/projects" },
  { icon: Ruler, title: "متراژ موردنظر را بخرید", body: "به اندازهٔ بودجهٔ خود، متر بخرید و مالک سهم آن شوید.", cta: "خرید متری", href: "/app/invest" },
  { icon: FileText, title: "اسناد و دارایی را دنبال کنید", body: "اسناد را ببینید و ارزش دارایی خود را دنبال کنید.", cta: "دارایی‌ها", href: "/app/portfolio" },
];

/**
 * Guided start — answers «از کجا شروع کنم؟» for new users. A real sequence
 * (choose → buy → follow), so numbered markers carry meaning, and each step
 * offers a quiet shortcut to begin. Kept calm: one card, hairline dividers.
 */
export function AppHowItWorks() {
  return (
    <section>
      <h2 className="mb-3 text-[16px] font-extrabold text-foreground">از کجا شروع کنم؟</h2>
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
        <ul className="divide-y divide-border">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <li key={s.title} className="flex items-center gap-3.5 px-4 py-3.5">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-soft text-foreground">
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
                  <span className="num tnum absolute -right-1 -top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13.5px] font-bold text-foreground">{s.title}</h3>
                  <p className="mt-0.5 text-[12px] leading-5 text-muted">{s.body}</p>
                </div>
                <Link
                  href={s.href}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-[11.5px] font-medium text-foreground transition-colors hover:bg-surface-soft"
                >
                  {s.cta}
                  <ArrowLeft className="h-3 w-3" strokeWidth={1.8} />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
