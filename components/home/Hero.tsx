import { ShieldCheck } from "lucide-react";
import { projects } from "@/lib/data";
import { toman, faPercent } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ProgressBar } from "@/components/ui/primitives";

export function Hero() {
  const featured = projects[0]; // آوا زعفرانیه

  return (
    <section className="container-x pt-10 sm:pt-14 lg:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        {/* Right: copy */}
        <div className="animate-fade-up order-1">
          <span className="hero-trust-badge inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium">
            <span className="hero-trust-badge-dot h-1.5 w-1.5 rounded-full" />
            سرمایه‌گذاری متری، مالکیت واقعی و رسمی
          </span>
          <h1 className="mt-6 text-[32px] font-extrabold leading-[1.32] tracking-tight text-foreground sm:text-[42px] lg:text-[48px]">
            سرمایه‌گذاری متری در پروژه‌های ملکی،
            <br className="hidden sm:block" />{" "}
            <span className="text-gold">شفاف و قابل پیگیری</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15.5px] leading-8 text-muted">
            پروژه‌های معتبر ملکی را بررسی کنید، مالکیت متری خریداری کنید و عملکرد
            سرمایه‌گذاری خود را در پنل شخصی دنبال کنید.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/app" size="lg" className="rounded-[14px]">
              شروع سرمایه‌گذاری
            </ButtonLink>
            <ButtonLink href="/projects" variant="outline" size="lg" className="rounded-[14px]">
              مشاهده پروژه‌ها
            </ButtonLink>
          </div>
          <p className="mt-4 text-[13px] leading-6 text-muted">
            برای خرید متری، کیف پول و مشاهده دارایی‌ها وارد وب‌اپ متری شوید.
          </p>

          <div className="mt-8 flex items-center gap-2.5 border-t border-border pt-6 text-[13.5px] text-muted">
            <ShieldCheck className="h-4 w-4 text-gold" strokeWidth={1.8} />
            مالکیت واقعی و ثبت‌شده در سند رسمی
          </div>
        </div>

        {/* Left: image + overlaid investment summary card */}
        <div className="animate-fade-up order-2 [animation-delay:0.12s]">
          <div className="relative">
            <PropertyImage
              src={featured.image}
              alt={featured.title}
              className="aspect-[4/3.4] w-full rounded-[var(--radius-xl)] shadow-soft ring-1 ring-black/[0.04] sm:aspect-[4/3.2]"
            />

            {/* Investment summary card — a compact, formal project dossier */}
            <div className="mx-auto -mt-24 w-[94%] overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-soft sm:absolute sm:bottom-6 sm:left-6 sm:right-auto sm:mt-0 sm:w-[330px]">
              <div className="h-[3px] w-full bg-gold" aria-hidden />
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-semibold uppercase tracking-wide text-gold">
                    پروژه منتخب
                  </span>
                  <span className="rounded-full border border-gold-line bg-gold-soft px-2.5 py-1 text-[11.5px] font-semibold text-foreground">
                    در حال تأمین
                  </span>
                </div>

                <h2 className="mt-3 text-[17px] font-bold leading-6 text-foreground">{featured.title}</h2>
                <p className="mt-1 text-[13px] text-muted">{featured.location}</p>

                <div className="my-4 h-px w-full bg-border" />

                <dl className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <dt className="text-[13px] text-muted">قیمت هر متر</dt>
                    <dd className="text-[14px] font-bold text-foreground tnum">{toman(featured.pricePerMeter)}</dd>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <dt className="text-[13px] text-muted">پیشرفت تأمین سرمایه</dt>
                      <dd className="text-[13.5px] font-bold text-foreground tnum">{faPercent(featured.funding)}</dd>
                    </div>
                    <ProgressBar value={featured.funding} className="h-2" />
                  </div>

                  <div className="flex items-center justify-between">
                    <dt className="text-[13px] text-muted">بازده مورد انتظار</dt>
                    <dd className="text-[14.5px] font-extrabold text-success tnum">{faPercent(featured.expectedReturn)} سالانه</dd>
                  </div>
                </dl>

                <ButtonLink href={`/projects/${featured.id}`} size="sm" className="mt-5 w-full rounded-[12px]">
                  مشاهده پروژه
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
