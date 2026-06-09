import Link from "next/link";
import {
  ShieldCheck,
  Eye,
  LineChart as LineIcon,
  Layers,
  Repeat,
  UserCheck,
  Building2,
  Ruler,
  FileText,
  Users,
  Building,
  Wallet,
  TrendingUp,
  Check,
  ArrowLeft,
} from "lucide-react";
import { faPercent } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/primitives";
import { StatCard, FeatureCard, StepCard } from "@/components/cards";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ProgressBar } from "@/components/ui/primitives";
import { IMAGES, portfolioSeries } from "@/lib/data";

/* ----------------------- Value proposition strip ------------------------ */
const VALUES = [
  { icon: <ShieldCheck className="h-5 w-5" strokeWidth={1.6} />, title: "مالکیت واقعی", desc: "شما مالک بخشی از سند رسمی هستید." },
  { icon: <Eye className="h-5 w-5" strokeWidth={1.6} />, title: "شفافیت کامل", desc: "همه اطلاعات مالی و پروژه در دسترس شماست." },
  { icon: <LineIcon className="h-5 w-5" strokeWidth={1.6} />, title: "گزارش پیشرفت", desc: "به‌روزرسانی منظم از وضعیت پروژه‌ها." },
  { icon: <Layers className="h-5 w-5" strokeWidth={1.6} />, title: "تنوع در پروژه‌ها", desc: "انتخاب از میان پروژه‌های معتبر در مناطق مختلف." },
  { icon: <Repeat className="h-5 w-5" strokeWidth={1.6} />, title: "نقدشوندگی بهتر", desc: "امکان خروج آسان‌تر از سرمایه‌گذاری." },
];

export function ValueStrip() {
  return (
    <section className="container-x pt-16 sm:pt-20">
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface-muted p-6 shadow-card sm:p-8">
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-border lg:[direction:ltr]">
          {VALUES.map((v) => (
            <div key={v.title} className="lg:[direction:rtl] lg:px-5 lg:first:pr-0 lg:last:pl-0">
              <FeatureCard icon={v.icon} title={v.title} description={v.desc} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- How it works ----------------------------- */
const STEPS = [
  { icon: <UserCheck className="h-5 w-5" strokeWidth={1.5} />, title: "ثبت‌نام و احراز هویت", desc: "ثبت‌نام کنید و هویت خود را به‌صورت سریع و امن تأیید کنید." },
  { icon: <Building2 className="h-5 w-5" strokeWidth={1.5} />, title: "انتخاب پروژه", desc: "پروژه موردنظر خود را بر اساس موقعیت، بازده و بودجه انتخاب کنید." },
  { icon: <Ruler className="h-5 w-5" strokeWidth={1.5} />, title: "سرمایه‌گذاری متری", desc: "از هر مقدار که بخواهید، به‌صورت متری در پروژه سرمایه‌گذاری کنید." },
  { icon: <FileText className="h-5 w-5" strokeWidth={1.5} />, title: "دریافت گزارش و سود", desc: "گزارش پیشرفت پروژه و سود حاصل از رشد ارزش ملک را دریافت کنید." },
];

export function HowItWorks() {
  return (
    <section id="how" className="container-x scroll-mt-24 pt-20 sm:pt-24">
      <SectionHeader
        eyebrow="فرآیند ساده"
        title="چگونه کار می‌کند؟"
        description="در چهار گام ساده، سرمایه‌گذاری متری خود را آغاز کنید."
        align="center"
      />
      <div className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <div key={s.title} className="relative">
            <StepCard step={i + 1} icon={s.icon} title={s.title} description={s.desc} />
            {i < STEPS.length - 1 && (
              <ArrowLeft className="absolute -left-3.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 text-border-strong lg:block" strokeWidth={1.5} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------- Stats --------------------------------- */
const STATS = [
  { icon: <Users className="h-5 w-5" strokeWidth={1.6} />, value: "۴۸,۳۵۷", label: "سرمایه‌گذار فعال" },
  { icon: <Building className="h-5 w-5" strokeWidth={1.6} />, value: "۳۱", label: "پروژه فعال" },
  { icon: <Wallet className="h-5 w-5" strokeWidth={1.6} />, value: "۱۲,۶۶۸ میلیارد", label: "کل سرمایه‌گذاری انجام‌شده (تومان)" },
  { icon: <TrendingUp className="h-5 w-5" strokeWidth={1.6} />, value: "۳۲.۶٪", label: "میانگین بازده سالانه" },
];

export function Stats() {
  return (
    <section className="container-x pt-20 sm:pt-24">
      <SectionHeader title="ملک متری در یک نگاه" description="ارقامی که اعتماد هزاران سرمایه‌گذار را نشان می‌دهد." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s) => (
          <StatCard key={s.label} icon={s.icon} value={s.value} label={s.label} />
        ))}
      </div>
    </section>
  );
}

/* -------------------------- Dashboard preview --------------------------- */
const CHECKS = [
  "ارزش روز دارایی‌های شما",
  "نمودار رشد سرمایه‌گذاری",
  "جزئیات پروژه‌های سرمایه‌گذاری‌شده",
  "گزارش‌های مالی و پیشرفت پروژه‌ها",
];

export function DashboardPreview() {
  // tiny sparkline from the real series
  const vals = portfolioSeries.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pts = vals
    .map((v, i) => `${(i / (vals.length - 1)) * 100},${36 - ((v - min) / (max - min)) * 32}`)
    .join(" ");

  return (
    <section className="container-x pt-20 sm:pt-24">
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-warm">
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
          {/* copy */}
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[30px]">
              همه چیز در پنل شخصی شما
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
              عملکرد سرمایه‌گذاری خود را لحظه‌به‌لحظه پیگیری کنید.
            </p>
            <ul className="mt-6 space-y-3.5">
              {CHECKS.map((c) => (
                <li key={c} className="flex items-center gap-3 text-[14.5px] text-foreground">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-primary-foreground">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <ButtonLink href="/dashboard" size="lg" className="mt-8">
              ورود به پنل
            </ButtonLink>
          </div>

          {/* mini dashboard mock */}
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-3 shadow-soft">
            <div className="flex gap-3">
              {/* mini sidebar */}
              <div className="hidden w-16 shrink-0 flex-col gap-2 rounded-[14px] bg-surface-soft p-2 sm:flex">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-7 rounded-lg ${i === 0 ? "bg-foreground" : "bg-border"}`} />
                ))}
              </div>
              {/* mini content */}
              <div className="flex-1 space-y-3">
                <div className="rounded-[14px] border border-border bg-surface p-3">
                  <div className="text-[11px] text-muted">ارزش کل دارایی‌ها</div>
                  <div className="mt-1 text-[18px] font-extrabold text-foreground tnum">۲,۶۵۰,۴۸۰,۰۰۰ تومان</div>
                  <svg viewBox="0 0 100 36" className="mt-2 h-12 w-full" preserveAspectRatio="none">
                    <polyline points={pts} fill="none" stroke="#080808" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: "بازده کل", v: "۲۳.۴٪" },
                    { l: "درآمد ماهانه", v: "۸.۴ م.ت" },
                    { l: "متر مالکیت", v: "۲۷۸.۶" },
                  ].map((k) => (
                    <div key={k.l} className="rounded-[12px] border border-border bg-surface p-2 text-center">
                      <div className="text-[16px] font-extrabold text-foreground tnum">{k.v}</div>
                      <div className="mt-0.5 text-[10px] text-muted">{k.l}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 rounded-[14px] border border-border bg-surface p-3">
                  {[68, 54, 72].map((p, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-[8px] bg-surface-warm" />
                      <div className="flex-1">
                        <ProgressBar value={p} />
                      </div>
                      <span className="text-[10px] font-semibold text-muted tnum">{faPercent(p)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Final CTA ----------------------------- */
export function FinalCta() {
  return (
    <section className="container-x pt-20 sm:pt-24">
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-warm">
        <div className="grid items-stretch gap-0 lg:grid-cols-2">
          <PropertyImage src={IMAGES.interiorB} alt="فضای داخلی لوکس" className="min-h-[240px] w-full lg:min-h-full" />
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-[30px]">
              همین حالا سرمایه‌گذاری هوشمند را آغاز کنید
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
              با چند کلیک، آینده مالی خود را بسازید.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/projects" size="lg">شروع سرمایه‌گذاری</ButtonLink>
              <ButtonLink href="/faq" variant="outline" size="lg">اطلاعات بیشتر</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------- Featured projects header link -------------------- */
export function FeaturedHeaderAction() {
  return (
    <Link href="/projects" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-foreground hover:text-muted">
      مشاهده همه پروژه‌ها
      <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
    </Link>
  );
}
