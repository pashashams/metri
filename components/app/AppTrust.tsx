import { FileText, BarChart3, BookText, ShieldCheck, type LucideIcon } from "lucide-react";

interface TrustItem {
  icon: LucideIcon;
  title: string;
  body: string;
}

const ITEMS: TrustItem[] = [
  { icon: FileText, title: "اسناد پروژه", body: "مدارک هر پروژه قابل مشاهده و پیگیری است." },
  { icon: BarChart3, title: "گزارش‌های دوره‌ای", body: "روند پروژه‌ها به‌صورت دوره‌ای منتشر می‌شود." },
  { icon: BookText, title: "دفترکل تراکنش‌ها", body: "هر واریز و برداشت در کیف پول ثبت می‌شود." },
  { icon: ShieldCheck, title: "احراز هویت کاربران", body: "سرمایه‌گذاری پس از تأیید هویت انجام می‌شود." },
];

/**
 * Trust / traceability section — «چرا متری قابل پیگیری است؟». Careful wording:
 * "قابل پیگیری / شفاف / مبتنی بر اسناد", never guaranteed-profit or risk-free
 * claims. A calm 2-column grid; gold is the trust accent here.
 */
export function AppTrust() {
  return (
    <section>
      <h2 className="mb-1 text-[16px] font-extrabold text-foreground">چرا متری قابل پیگیری است؟</h2>
      <p className="mb-3 text-[12px] leading-5 text-muted">
        تصمیم‌گیری شما بر پایهٔ اسناد و گزارش‌های شفاف انجام می‌شود.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {ITEMS.map((it) => {
          const Icon = it.icon;
          return (
            <div
              key={it.title}
              className="rounded-[var(--radius-md)] border border-border bg-surface p-3.5 shadow-card"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-gold">
                <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
              </span>
              <h3 className="mt-2.5 text-[12.5px] font-bold leading-5 text-foreground">{it.title}</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">{it.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
