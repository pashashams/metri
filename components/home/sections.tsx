import Link from "next/link";
import {
  FileCheck2,
  Eye,
  BadgeCheck,
  LineChart as LineIcon,
  LayoutDashboard,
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
  MessageCircle,
} from "lucide-react";
import { faPercent } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/primitives";
import { StatCard, StepCard } from "@/components/cards";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ProgressBar } from "@/components/ui/primitives";
import { IMAGES, portfolioSeries } from "@/lib/data";

/* ----------------------- Trust / benefits strip ------------------------- */
const VALUES = [
  { icon: <FileCheck2 className="h-5 w-5" strokeWidth={1.6} />, title: "مالکیت قابل پیگیری", desc: "سهم متری شما در سند رسمی ثبت و قابل ردیابی است." },
  { icon: <Eye className="h-5 w-5" strokeWidth={1.6} />, title: "شفافیت کامل", desc: "اطلاعات مالی و حقوقی هر پروژه به‌صورت کامل در دسترس است." },
  { icon: <BadgeCheck className="h-5 w-5" strokeWidth={1.6} />, title: "پروژه‌های بررسی‌شده", desc: "هر پروژه پیش از عرضه از نظر فنی و حقوقی ارزیابی می‌شود." },
  { icon: <LineIcon className="h-5 w-5" strokeWidth={1.6} />, title: "گزارش پیشرفت", desc: "به‌روزرسانی منظم از روند ساخت و عملکرد سرمایه‌گذاری." },
  { icon: <LayoutDashboard className="h-5 w-5" strokeWidth={1.6} />, title: "پنل سرمایه‌گذار", desc: "دارایی‌ها، بازدهی و تراکنش‌ها در یک داشبورد اختصاصی." },
];

export function ValueStrip() {
  return (
    <section className="container-x pt-16 sm:pt-20">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {VALUES.map((v) => (
          <div
            key={v.title}
            className="flex h-full flex-col gap-4 rounded-[var(--radius-md)] border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:border-gold-line hover:shadow-soft"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-gold-line bg-gold-soft text-gold">
              {v.icon}
            </div>
            <h3 className="text-[15.5px] font-bold leading-6 text-foreground">{v.title}</h3>
            <p className="text-[13.5px] leading-[1.7] text-muted">{v.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- How it works ----------------------------- */
const STEPS = [
  { icon: <UserCheck className="h-5 w-5" strokeWidth={1.5} />, title: "ثبت‌نام و احراز هویت", desc: "حساب خود را بسازید و هویت‌تان را به‌صورت سریع و امن تأیید کنید." },
  { icon: <Building2 className="h-5 w-5" strokeWidth={1.5} />, title: "انتخاب پروژه", desc: "پروژه مناسب را بر اساس موقعیت، بازده و بودجه انتخاب کنید." },
  { icon: <Ruler className="h-5 w-5" strokeWidth={1.5} />, title: "سرمایه‌گذاری متری", desc: "به هر میزان که می‌خواهید، مالکیت متری در پروژه خریداری کنید." },
  { icon: <FileText className="h-5 w-5" strokeWidth={1.5} />, title: "دریافت گزارش و سود", desc: "گزارش پیشرفت پروژه و سود حاصل از رشد ارزش ملک را دریافت کنید." },
];

export function HowItWorks() {
  return (
    <section id="how" className="container-x scroll-mt-24 pt-20 sm:pt-24">
      <SectionHeader
        eyebrow="فرآیند ساده"
        title="چگونه کار می‌کند؟"
        description="در چهار گام ساده، در بهترین پروژه‌های ملکی سرمایه‌گذاری کنید."
        align="center"
      />
      <div className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <div key={s.title} className="relative">
            <StepCard step={i + 1} icon={s.icon} title={s.title} description={s.desc} />
            {i < STEPS.length - 1 && (
              <ArrowLeft className="absolute -left-3.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 text-gold-line lg:block" strokeWidth={1.5} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link
          href="/how-it-works"
          className="inline-flex items-center gap-1.5 rounded-[12px] border border-border-strong bg-surface px-4 py-2.5 text-[13.5px] font-semibold text-foreground transition-colors hover:border-gold-line hover:text-gold"
        >
          راهنمای کامل سرمایه‌گذاری
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
        </Link>
      </div>
    </section>
  );
}

/* ----------------------------- Platform metrics ------------------------- */
// Static showcase figures. Structured for a later wire-up to real platform
// data; intentionally not fetched here (no backend call).
const STATS = [
  { icon: <Users className="h-5 w-5" strokeWidth={1.6} />, value: "۴۸,۳۵۷", label: "تعداد سرمایه‌گذاران" },
  { icon: <Building className="h-5 w-5" strokeWidth={1.6} />, value: "۳۱", label: "پروژه‌های فعال" },
  { icon: <Wallet className="h-5 w-5" strokeWidth={1.6} />, value: "۱۲,۶۶۸ میلیارد", label: "ارزش کل دارایی‌ها (تومان)" },
  { icon: <TrendingUp className="h-5 w-5" strokeWidth={1.6} />, value: "۳۲.۶٪", label: "متوسط بازده سالانه" },
];

export function Stats() {
  return (
    <section className="container-x pt-20 sm:pt-24">
      <SectionHeader title="متری در یک نگاه" description="ارقامی که اعتماد هزاران سرمایه‌گذار را نشان می‌دهد." />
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
  "نمای کلی دارایی‌ها و بازدهی",
  "مدیریت سرمایه‌گذاری‌ها و تراکنش‌ها",
  "دسترسی به گزارش‌های پروژه‌ها",
  "مدیریت کیف پول و برداشت سود",
];

export function DashboardPreview() {
  // tiny sparkline from the real series
  const vals = portfolioSeries.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pts = vals
    .map((v, i) => `${(i / (vals.length - 1)) * 100},${36 - ((v - min) / (max - min)) * 32}`)
    .join(" ");
  const areaPts = `0,36 ${pts} 100,36`;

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
              با پنل کاربری اختصاصی، کنترل کامل سرمایه‌گذاری خود را در اختیار دارید.
            </p>
            <ul className="mt-6 space-y-3.5">
              {CHECKS.map((c) => (
                <li key={c} className="flex items-center gap-3 text-[14.5px] text-foreground">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-gold">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <ButtonLink href="/app/dashboard" size="lg" className="mt-8 rounded-[14px]">
              ورود به پنل
            </ButtonLink>
          </div>

          {/* mini dashboard mock (presentational only) */}
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-soft">
            {/* mock top bar */}
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-[9px] bg-foreground" />
                <div className="space-y-1">
                  <span className="block h-2 w-20 rounded-full bg-border-strong" />
                  <span className="block h-1.5 w-12 rounded-full bg-border" />
                </div>
              </div>
              <span className="h-7 w-7 rounded-full border border-border bg-surface-soft" />
            </div>

            <div className="flex gap-3">
              {/* mini sidebar */}
              <div className="hidden w-14 shrink-0 flex-col gap-2 rounded-[14px] bg-surface-soft p-2 sm:flex">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-7 rounded-lg ${i === 0 ? "bg-foreground" : "bg-border"}`} />
                ))}
              </div>
              {/* mini content */}
              <div className="flex-1 space-y-3">
                <div className="rounded-[14px] border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <div className="text-[11.5px] text-muted">ارزش کل دارایی‌ها</div>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-success/10 px-1.5 py-0.5 text-[11px] font-semibold text-success tnum">
                      <TrendingUp className="h-3 w-3" strokeWidth={2} /> ۲۳.۴٪
                    </span>
                  </div>
                  <div className="mt-1.5 text-[20px] font-extrabold text-foreground tnum">۲,۶۵۰,۴۸۰,۰۰۰ <span className="text-[12px] font-medium text-muted">تومان</span></div>
                  <svg viewBox="0 0 100 36" className="mt-3 h-14 w-full" preserveAspectRatio="none">
                    <polygon points={areaPts} fill="rgb(var(--success) / 0.08)" stroke="none" />
                    <polyline points={pts} fill="none" stroke="#1F7A4D" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: "بازده کل", v: "۲۳.۴٪" },
                    { l: "درآمد ماهانه", v: "۸.۴ م.ت" },
                    { l: "متر مالکیت", v: "۲۷۸.۶" },
                  ].map((k) => (
                    <div key={k.l} className="rounded-[12px] border border-border bg-surface p-2.5 text-center">
                      <div className="text-[16px] font-extrabold text-foreground tnum">{k.v}</div>
                      <div className="mt-1 text-[11px] text-muted">{k.l}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2.5 rounded-[14px] border border-border bg-surface p-3.5">
                  {[68, 54, 72].map((p, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <span className="h-6 w-6 shrink-0 rounded-[8px] border border-gold-line bg-gold-soft" />
                      <div className="flex-1">
                        <ProgressBar value={p} />
                      </div>
                      <span className="text-[11px] font-semibold text-muted tnum">{faPercent(p)}</span>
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
          <PropertyImage src={IMAGES.interiorB} alt="فضای داخلی یک پروژه ملکی" className="min-h-[260px] w-full lg:min-h-full" />
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <span className="mb-3 inline-flex w-fit items-center gap-2 text-[12.5px] font-semibold text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              گام بعدی شما
            </span>
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-[30px]">
              آینده سرمایه‌گذاری خود را با متری بسازید
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
              در پروژه‌های معتبر ملکی، امن و شفاف سرمایه‌گذاری کنید.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/projects" size="lg" className="rounded-[14px]">شروع سرمایه‌گذاری</ButtonLink>
              <ButtonLink href="/faq" variant="outline" size="lg" className="rounded-[14px]">اطلاعات بیشتر</ButtonLink>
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
    <Link href="/projects" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-foreground transition-colors hover:text-gold">
      مشاهده همه پروژه‌ها
      <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
    </Link>
  );
}

/* ------------------------- FAQ preview view-all link -------------------- */
export function FaqViewAllAction() {
  return (
    <Link
      href="/faq"
      className="inline-flex items-center gap-1.5 rounded-[12px] border border-border-strong bg-surface px-3.5 py-2 text-[13.5px] font-semibold text-foreground transition-colors hover:border-gold-line hover:text-gold"
    >
      مشاهده همه سوالات
      <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
    </Link>
  );
}

/* --------------------- FAQ preview support side card -------------------- */
export function FaqSupportCard() {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface-warm p-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-gold-line bg-gold-soft text-gold">
        <MessageCircle className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <h3 className="mt-4 text-[15.5px] font-bold text-foreground">پاسخ خود را پیدا نکردید؟</h3>
      <p className="mt-2.5 text-[13.5px] leading-7 text-muted">
        کارشناسان متری آماده پاسخگویی به شما هستند.
      </p>
      <ButtonLink href="/contact" variant="outline" size="sm" className="mt-5 rounded-[12px]">
        تماس با پشتیبانی
      </ButtonLink>
    </div>
  );
}
