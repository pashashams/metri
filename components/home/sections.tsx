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
  ArrowLeft,
  MessageCircle,
  Layers,
  ShieldCheck,
  Repeat,
  Home,
  User,
  Plus,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/primitives";
import { StatCard, StepCard } from "@/components/cards";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { IMAGES } from "@/lib/data";

/* ----------------------- Trust / benefits strip ------------------------- */
const VALUES = [
  { icon: <FileCheck2 className="h-5 w-5" strokeWidth={1.6} />, title: "مالکیت قابل پیگیری", desc: "سهم متری شما در سند رسمی ثبت و قابل ردیابی است." },
  { icon: <Eye className="h-5 w-5" strokeWidth={1.6} />, title: "شفافیت کامل", desc: "اطلاعات مالی و حقوقی هر پروژه به‌صورت کامل در دسترس است." },
  { icon: <BadgeCheck className="h-5 w-5" strokeWidth={1.6} />, title: "پروژه‌های بررسی‌شده", desc: "هر پروژه پیش از عرضه از نظر فنی و حقوقی ارزیابی می‌شود." },
  { icon: <LineIcon className="h-5 w-5" strokeWidth={1.6} />, title: "گزارش پیشرفت", desc: "به‌روزرسانی منظم از روند ساخت و عملکرد سرمایه‌گذاری." },
  { icon: <LayoutDashboard className="h-5 w-5" strokeWidth={1.6} />, title: "پنل سرمایه‌گذار", desc: "دارایی‌ها، بازدهی و تراکنش‌ها در یک وب‌اپ اختصاصی." },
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

/* --------------------- Web app promo (+ phone mockup) ------------------- */
const APP_FEATURES = [
  { icon: <Building2 className="h-[18px] w-[18px]" strokeWidth={1.7} />, label: "خرید متری پروژه‌ها" },
  { icon: <Wallet className="h-[18px] w-[18px]" strokeWidth={1.7} />, label: "کیف پول و تراکنش‌ها" },
  { icon: <Layers className="h-[18px] w-[18px]" strokeWidth={1.7} />, label: "دارایی‌ها و مالکیت متری" },
  { icon: <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.7} />, label: "احراز هویت و اسناد" },
  { icon: <Repeat className="h-[18px] w-[18px]" strokeWidth={1.7} />, label: "درخواست فروش و خروج" },
];

/**
 * Static, presentational preview of the /app mobile web app — mirrors the real
 * viewport (app header, dark portfolio summary, quick actions, bottom nav).
 * No real data, no screenshots, no Milli branding; Metri tokens only.
 */
function AppPhoneMock() {
  return (
    <div className="w-[270px] rounded-[40px] border border-border-strong bg-surface p-2.5 shadow-soft" aria-hidden>
      <div className="overflow-hidden rounded-[32px] border border-border bg-surface-soft">
        {/* app header */}
        <div className="flex items-center justify-between border-b border-border bg-surface/90 px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-foreground text-[9px] font-bold text-primary-foreground">م</span>
            <span className="text-[12px] font-extrabold text-foreground">متری</span>
          </div>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-1 text-[9.5px] font-bold text-foreground tnum">
            <Wallet className="h-3 w-3 text-muted" strokeWidth={1.8} /> ۳٫۰ میلیارد
          </span>
        </div>

        {/* content */}
        <div className="space-y-3 p-3">
          {/* portfolio summary */}
          <div className="overflow-hidden rounded-[16px] bg-foreground text-primary-foreground">
            <div className="h-[3px] w-full bg-gold/70" />
            <div className="p-4">
              <div className="text-[9.5px] text-white/55">ارزش کل دارایی‌ها</div>
              <div className="mt-1 text-[19px] font-extrabold tnum">۲٬۷۴۸٬۰۰۰٬۰۰۰</div>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {[
                  { l: "کیف پول", v: "۳٫۰ م" },
                  { l: "متر مالکیت", v: "۷۵" },
                  { l: "پروژه", v: "۲" },
                ].map((s) => (
                  <div key={s.l} className="rounded-[10px] bg-white/[0.07] p-2">
                    <div className="text-[8px] text-white/50">{s.l}</div>
                    <div className="mt-0.5 text-[11px] font-bold tnum">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* quick actions */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: <Building2 className="h-4 w-4" strokeWidth={1.8} />, l: "خرید", lead: true },
              { icon: <Plus className="h-4 w-4" strokeWidth={1.8} />, l: "شارژ", lead: false },
              { icon: <Repeat className="h-4 w-4" strokeWidth={1.8} />, l: "فروش", lead: false },
              { icon: <FileText className="h-4 w-4" strokeWidth={1.8} />, l: "اسناد", lead: false },
            ].map((a) => (
              <div key={a.l} className="flex flex-col items-center gap-1 rounded-[12px] border border-border bg-surface p-2">
                <span
                  className={
                    a.lead
                      ? "flex h-8 w-8 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-gold"
                      : "flex h-8 w-8 items-center justify-center rounded-full bg-surface-soft text-foreground"
                  }
                >
                  {a.icon}
                </span>
                <span className="text-[8.5px] font-medium text-foreground">{a.l}</span>
              </div>
            ))}
          </div>

          {/* recommended project */}
          <div className="rounded-[14px] border border-border bg-surface p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-foreground">پروژه پیشنهادی</span>
              <span className="rounded-full border border-pistachio-line bg-pistachio-soft px-1.5 py-0.5 text-[8px] font-semibold text-foreground">ریسک پایین</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-9 w-9 shrink-0 rounded-[10px] bg-surface-warm" />
              <div className="flex-1">
                <div className="h-1.5 w-20 rounded-full bg-border-strong" />
                <div className="mt-1.5 h-1.5 w-12 rounded-full bg-border" />
              </div>
              <span className="text-[10px] font-extrabold text-success tnum">۳۱٪</span>
            </div>
          </div>
        </div>

        {/* bottom nav */}
        <div className="grid grid-cols-5 border-t border-border bg-surface px-1 py-2">
          {[
            { icon: <Home className="h-[17px] w-[17px]" strokeWidth={2} />, active: true },
            { icon: <Building2 className="h-[17px] w-[17px]" strokeWidth={1.7} />, active: false },
            { icon: <Wallet className="h-[17px] w-[17px]" strokeWidth={1.7} />, active: false },
            { icon: <Layers className="h-[17px] w-[17px]" strokeWidth={1.7} />, active: false },
            { icon: <User className="h-[17px] w-[17px]" strokeWidth={1.7} />, active: false },
          ].map((t, i) => (
            <span key={i} className="flex justify-center">
              <span
                className={
                  t.active
                    ? "flex h-7 w-10 items-center justify-center rounded-full bg-pistachio-soft text-pistachio"
                    : "flex h-7 w-10 items-center justify-center text-muted-foreground"
                }
              >
                {t.icon}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WebAppPromo() {
  return (
    <section className="container-x pt-20 sm:pt-24">
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface-warm">
        <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          {/* copy */}
          <div>
            <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              وب‌اپلیکیشن متری
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-[1.35] tracking-tight text-foreground sm:text-[30px]">
              همه سرمایه‌گذاری‌های شما، داخل یک وب‌اپ ساده و امن
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-8 text-muted">
              در وب‌اپ متری می‌توانید پروژه‌ها را بررسی کنید، خرید متری انجام دهید، کیف پول خود را
              مدیریت کنید، دارایی‌ها و اسناد را ببینید و وضعیت احراز هویت را پیگیری کنید؛ بدون نیاز
              به نصب اپلیکیشن.
            </p>

            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {APP_FEATURES.map((f) => (
                <li
                  key={f.label}
                  className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-3.5 py-3 shadow-card"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-gold">
                    {f.icon}
                  </span>
                  <span className="text-[13.5px] font-medium text-foreground">{f.label}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/app" size="lg" className="rounded-[14px]">ورود به وب‌اپ متری</ButtonLink>
              <ButtonLink href="/projects" variant="outline" size="lg" className="rounded-[14px]">مشاهده پروژه‌ها</ButtonLink>
            </div>
            <p className="mt-4 text-[12.5px] leading-6 text-muted">
              وب‌اپ متری در مرورگر موبایل و دسکتاپ کار می‌کند؛ بدون نیاز به نصب.
            </p>
          </div>

          {/* phone mockup */}
          <div className="flex justify-center">
            <AppPhoneMock />
          </div>
        </div>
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
              <ButtonLink href="/app" size="lg" className="rounded-[14px]">شروع سرمایه‌گذاری</ButtonLink>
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
