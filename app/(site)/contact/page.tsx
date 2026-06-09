import { Phone, Mail, MapPin, Clock, MessageCircle, Send, Headphones, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BreadcrumbSchema, OrganizationSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "تماس با ما",
  description:
    "برای مشاوره سرمایه‌گذاری، پشتیبانی یا هر پرسشی با کارشناسان ملک متری در ارتباط باشید.",
  path: "/contact",
});

const supportCards = [
  { icon: <Headphones className="h-5 w-5" strokeWidth={1.7} />, title: "پشتیبانی تلفنی", desc: "همه‌روزه از ۹ تا ۱۸", action: "۰۲۱-۹۱۰۰۸۰۸۰" },
  { icon: <MessageCircle className="h-5 w-5" strokeWidth={1.7} />, title: "گفتگوی آنلاین", desc: "پاسخ‌گویی سریع کارشناسان", action: "شروع گفتگو" },
  { icon: <FileText className="h-5 w-5" strokeWidth={1.7} />, title: "راهنمای سرمایه‌گذاری", desc: "آموزش گام‌به‌گام", action: "مشاهده راهنما" },
];

export default function ContactPage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <OrganizationSchema />
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "تماس با ما", path: "/contact" },
        ]}
      />
      <div className="max-w-2xl">
        <h1 className="text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">تماس با ما</h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          برای مشاوره سرمایه‌گذاری، پشتیبانی یا هر پرسشی با ما در ارتباط باشید. کارشناسان ملک متری پاسخ‌گوی شما هستند.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
        {/* Form */}
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card sm:p-8">
          <h2 className="text-[18px] font-extrabold text-foreground">ارسال پیام</h2>
          <p className="mt-1.5 text-[13.5px] text-muted">فرم زیر را تکمیل کنید؛ در کمترین زمان با شما تماس می‌گیریم.</p>
          <form className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">نام و نام خانوادگی</label>
                <input className="input" placeholder="مثال: علی محمدی" />
              </div>
              <div>
                <label className="label">شماره موبایل</label>
                <input className="input tnum" placeholder="۰۹۱۲۳۴۵۶۷۸۹" inputMode="tel" />
              </div>
            </div>
            <div>
              <label className="label">موضوع</label>
              <select className="input">
                <option>مشاوره سرمایه‌گذاری</option>
                <option>پشتیبانی فنی</option>
                <option>همکاری و معرفی پروژه</option>
                <option>سایر موارد</option>
              </select>
            </div>
            <div>
              <label className="label">پیام شما</label>
              <textarea className="input h-32 resize-none py-3" placeholder="پیام خود را بنویسید..." />
            </div>
            <Button type="button" size="lg" className="w-full sm:w-auto">
              <Send className="h-4 w-4" strokeWidth={1.8} /> ارسال پیام
            </Button>
            <p className="text-[12.5px] leading-6 text-muted">
              ثبت آنلاین پیام به‌زودی فعال می‌شود؛ در حال حاضر از طریق تلفن یا ایمیل با کارشناسان ما در ارتباط باشید.
            </p>
          </form>
        </div>

        {/* Info */}
        <div className="space-y-4">
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card">
            <ul className="space-y-5">
              {[
                { icon: <Phone className="h-5 w-5" strokeWidth={1.7} />, l: "تلفن تماس", v: "۰۲۱-۹۱۰۰۸۰۸۰" },
                { icon: <Mail className="h-5 w-5" strokeWidth={1.7} />, l: "ایمیل", v: "info@melkmetri.com" },
                { icon: <MapPin className="h-5 w-5" strokeWidth={1.7} />, l: "نشانی", v: "تهران، خیابان ولیعصر، پلاک ۱۰۰، طبقه ۵" },
                { icon: <Clock className="h-5 w-5" strokeWidth={1.7} />, l: "ساعات پاسخ‌گویی", v: "شنبه تا چهارشنبه، ۹ تا ۱۸" },
              ].map((it) => (
                <li key={it.l} className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-surface-soft text-foreground">{it.icon}</span>
                  <div>
                    <div className="text-[12.5px] text-muted">{it.l}</div>
                    <div className="mt-0.5 text-[14px] font-bold text-foreground tnum">{it.v}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Map placeholder */}
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border">
            <div className="flex h-44 items-center justify-center bg-surface-warm text-muted">
              <div className="text-center">
                <MapPin className="mx-auto h-7 w-7" strokeWidth={1.5} />
                <p className="mt-2 text-[13px]">موقعیت دفتر مرکزی روی نقشه</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Support cards */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {supportCards.map((c) => (
          <div key={c.title} className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-surface-soft text-foreground">{c.icon}</span>
            <h3 className="mt-4 text-[15px] font-bold text-foreground">{c.title}</h3>
            <p className="mt-1 text-[13px] text-muted">{c.desc}</p>
            <div className="mt-3 text-[13.5px] font-semibold text-foreground tnum">{c.action}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
