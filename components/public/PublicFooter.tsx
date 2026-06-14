import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

const COLS = [
  {
    title: "دسترسی سریع",
    links: [
      { label: "خانه", href: "/" },
      { label: "پروژه‌ها", href: "/projects" },
      { label: "سرمایه‌گذاری", href: "/app/dashboard" },
      { label: "چگونه کار می‌کند", href: "/how-it-works" },
      { label: "مجله", href: "/magazine" },
    ],
  },
  {
    title: "شفافیت",
    links: [
      { label: "کارمزدها", href: "/fees" },
      { label: "ریسک‌ها", href: "/risks" },
      { label: "مجوزها و اعتماد", href: "/licenses" },
      { label: "پرسش‌های متداول", href: "/faq" },
    ],
  },
  {
    title: "پشتیبانی",
    links: [
      { label: "تماس با ما", href: "/contact" },
      { label: "راهنمای سرمایه‌گذاری", href: "/how-it-works" },
      { label: "قوانین و مقررات", href: "/faq" },
      { label: "سیاست حریم خصوصی", href: "/faq" },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-surface-muted">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-[13.5px] leading-7 text-muted">
              پلتفرم سرمایه‌گذاری متری در املاک، شفاف، امن و هوشمند.
            </p>
          </div>

          {COLS.map((col) => (
            <div key={col.title}>
              <h4 className="text-[14px] font-bold text-foreground">{col.title}</h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[13.5px] text-muted transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 className="text-[14px] font-bold text-foreground">تماس با ما</h4>
            <ul className="mt-4 space-y-3.5 text-[13.5px] text-muted">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                <span className="tnum">۰۲۱-۹۱۰۰۸۰۸۰</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                info@melkmetri.com
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.7} />
                تهران، خیابان ولیعصر، پلاک ۱۰۰، طبقه ۵
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Risk / legal disclosure */}
      <div className="border-t border-border">
        <div className="container-x py-6">
          <p className="rounded-[var(--radius-md)] border border-warning-border/60 bg-warning-bg px-5 py-4 text-[13px] leading-7 text-muted">
            سرمایه‌گذاری در پروژه‌های ملکی ممکن است با ریسک‌هایی مانند تأخیر در اجرا،
            تغییرات بازار و نقدشوندگی همراه باشد. پیش از سرمایه‌گذاری، جزئیات هر پروژه و
            اسناد مرتبط را بررسی کنید.
          </p>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-center text-[13px] text-muted sm:flex-row sm:text-right">
          <span>تمامی حقوق این وب‌سایت متعلق به متری است.</span>
          <span className="tnum">۱۴۰۳ © melkmetri.com</span>
        </div>
      </div>
    </footer>
  );
}
