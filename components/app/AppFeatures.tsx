import Link from "next/link";
import { Building2, FileText, PieChart, Repeat, ShieldCheck, ArrowLeft, type LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  body: string;
  href: string;
}

const FEATURES: Feature[] = [
  { icon: Building2, title: "خرید متری ملک", body: "خرید مرحله‌ای از پروژه‌های منتخب", href: "/app/projects" },
  { icon: FileText, title: "مشاهده اسناد", body: "دسترسی به مدارک و گزارش‌های پروژه", href: "/app/documents" },
  { icon: PieChart, title: "مدیریت دارایی", body: "متراژ، ارزش روز و وضعیت پروژه‌ها", href: "/app/portfolio" },
  { icon: Repeat, title: "درخواست فروش", body: "ثبت فروش دارایی‌های قابل‌فروش", href: "/app/sell-requests" },
  { icon: ShieldCheck, title: "کیف پول امن", body: "شارژ، برداشت و تراکنش‌ها", href: "/app/wallet" },
];

/**
 * Feature discovery — answers «با متری چه کارهایی می‌توانید انجام دهید؟». An
 * app-style horizontal rail of equal tiles so it never adds page-level
 * horizontal overflow at 320px (only the rail scrolls); bleeds to the screen
 * edges via -mx-4 / px-4 like QuickActions.
 */
export function AppFeatures() {
  return (
    <section>
      <h2 className="mb-3 text-[16px] font-extrabold text-foreground">با متری چه کارهایی می‌توانید انجام دهید؟</h2>
      <div className="rail -mx-4 px-4">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <Link
              key={f.title}
              href={f.href}
              className="group flex w-[160px] shrink-0 snap-start flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card transition-colors hover:border-gold-line hover:bg-surface-soft"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-gold">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </span>
              <h3 className="mt-3 text-[13.5px] font-bold text-foreground">{f.title}</h3>
              <p className="mt-1 text-[11.5px] leading-5 text-muted">{f.body}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-foreground transition-colors group-hover:text-gold">
                باز کردن
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
