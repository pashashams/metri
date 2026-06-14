import Link from "next/link";
import { Phone, Mail, Clock, HelpCircle, MessageCircle, ArrowLeft } from "lucide-react";

import { AppPageHeader } from "@/components/app/AppPageHeader";
import { Badge } from "@/components/ui/primitives";

export const metadata = { title: "پشتیبانی | متری" };

const FAQ_LINKS = [
  { label: "متری چگونه کار می‌کند؟", href: "/how-it-works" },
  { label: "کارمزدها و هزینه‌ها", href: "/fees" },
  { label: "ریسک‌ها و شفافیت", href: "/risks" },
  { label: "سوالات پرتکرار", href: "/faq" },
];

export default function SupportPage() {
  return (
    <div>
      <AppPageHeader title="پشتیبانی" subtitle="راه‌های ارتباط با تیم متری و پاسخ سوال‌های رایج." />

      <div className="space-y-5">
        {/* Channels */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href="tel:+982191300000"
            className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card transition-colors hover:bg-surface-soft"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-soft text-foreground">
              <Phone className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <div>
              <div className="text-[13.5px] font-bold text-foreground">پشتیبانی تلفنی</div>
              <div className="mt-0.5 text-[12.5px] text-muted tnum">۰۲۱ ۹۱۳۰ ۰۰۰۰</div>
            </div>
          </a>

          <a
            href="mailto:info@melkmetri.com"
            className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card transition-colors hover:bg-surface-soft"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-soft text-foreground">
              <Mail className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <div>
              <div className="text-[13.5px] font-bold text-foreground">ایمیل پشتیبانی</div>
              <div className="mt-0.5 text-[12.5px] text-muted">info@melkmetri.com</div>
            </div>
          </a>
        </div>

        {/* Hours */}
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface-soft px-4 py-3.5">
          <Clock className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
          <p className="text-[12.5px] text-muted">ساعات پاسخگویی: شنبه تا پنج‌شنبه، ۹ تا ۱۸</p>
        </div>

        {/* FAQ shortcuts */}
        <section>
          <h2 className="mb-3 text-[15px] font-bold text-foreground">راهنما و سوالات پرتکرار</h2>
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
            <ul className="divide-y divide-border">
              {FAQ_LINKS.map((f) => (
                <li key={f.href}>
                  <Link href={f.href} className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-soft">
                    <span className="flex items-center gap-2.5 text-[13.5px] text-foreground">
                      <HelpCircle className="h-4 w-4 text-muted" strokeWidth={1.7} />
                      {f.label}
                    </span>
                    <ArrowLeft className="h-4 w-4 text-muted" strokeWidth={1.8} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Ticket placeholder — no backend ticketing yet */}
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="h-5 w-5 text-foreground" strokeWidth={1.7} />
            <h2 className="text-[15px] font-bold text-foreground">ثبت درخواست پشتیبانی</h2>
            <Badge tone="muted">به‌زودی</Badge>
          </div>
          <p className="mt-2 text-[12.5px] leading-6 text-muted">
            سامانهٔ تیکت درون‌برنامه‌ای به‌زودی فعال می‌شود. تا آن زمان از طریق تلفن یا ایمیل با ما در ارتباط باشید.
          </p>
          <a href="mailto:info@melkmetri.com" className="btn-primary btn-sm mt-4">
            ارسال ایمیل به پشتیبانی
          </a>
        </div>
      </div>
    </div>
  );
}
