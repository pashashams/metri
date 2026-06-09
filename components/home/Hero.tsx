import { Users, ArrowLeft } from "lucide-react";
import { projects } from "@/lib/data";
import { toman, faPercent, faNum } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ProgressBar } from "@/components/ui/primitives";

export function Hero() {
  const featured = projects[0]; // آوا زعفرانیه

  return (
    <section className="container-x pt-10 sm:pt-14 lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
        {/* Right: copy */}
        <div className="animate-fade-up order-1">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-soft px-3.5 py-1.5 text-[13px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            سرمایه‌گذاری متری، مالکیت واقعی و رسمی
          </span>
          <h1 className="mt-5 text-[34px] font-extrabold leading-[1.25] tracking-tight text-foreground sm:text-[44px] lg:text-[52px]">
            سرمایه‌گذاری متری
            <br /> در املاک، شفاف و هوشمند
          </h1>
          <p className="mt-5 max-w-xl text-[15.5px] leading-8 text-muted">
            با ملک متری، مالکیت واقعی و شفاف از رشد ارزش املاک در بهترین مناطق
            تهران سهم ببرید.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink href="/projects" size="lg">
              شروع سرمایه‌گذاری
            </ButtonLink>
            <ButtonLink href="/#how" variant="outline" size="lg">
              چگونه کار می‌کند؟
            </ButtonLink>
          </div>

          <div className="mt-9 flex items-center gap-4">
            <div className="flex -space-x-3 space-x-reverse">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className="h-9 w-9 rounded-full border-2 border-background bg-surface-warm"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg,#e9e5dc,#d7d2c6)",
                  }}
                />
              ))}
            </div>
            <p className="text-[13.5px] text-muted">
              <span className="font-bold text-foreground tnum">+۱۲,۴۰۰</span> سرمایه‌گذار تا امروز
            </p>
          </div>
        </div>

        {/* Left: image + floating project card */}
        <div className="animate-fade-up order-2 [animation-delay:0.12s]">
          <div className="relative">
            <PropertyImage
              src={featured.image}
              alt={featured.title}
              className="aspect-[4/3.4] w-full rounded-[var(--radius-xl)] shadow-soft sm:aspect-[4/3]"
            />

            {/* Floating featured card */}
            <div className="mx-auto -mt-20 w-[92%] rounded-[var(--radius-lg)] border border-border bg-surface/95 p-5 shadow-soft backdrop-blur-sm sm:absolute sm:bottom-5 sm:left-5 sm:right-auto sm:mt-0 sm:w-[300px]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-bold text-foreground">{featured.title}</h3>
                  <p className="mt-0.5 text-[12px] text-muted">{featured.location}</p>
                </div>
                <span className="rounded-full bg-foreground px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                  منتخب
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-[10px] bg-surface-soft p-2.5">
                  <div className="text-muted">قیمت هر متر</div>
                  <div className="mt-1 font-bold text-foreground tnum">{toman(featured.pricePerMeter)}</div>
                </div>
                <div className="rounded-[10px] bg-surface-soft p-2.5">
                  <div className="text-muted">بازده مورد انتظار</div>
                  <div className="mt-1 font-bold text-success tnum">{faPercent(featured.expectedReturn)} سالانه</div>
                </div>
              </div>

              <div className="mt-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                  <span className="text-muted">درصد تأمین سرمایه</span>
                  <span className="font-semibold text-foreground tnum">{faPercent(featured.funding)}</span>
                </div>
                <ProgressBar value={featured.funding} />
              </div>

              <div className="mt-4 flex items-center gap-2 text-[12px] text-muted">
                <Users className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span><span className="font-semibold text-foreground tnum">+{faNum(featured.investors)}</span> سرمایه‌گذار</span>
              </div>

              <div className="mt-4 flex gap-2">
                <ButtonLink href="/projects" size="sm" className="flex-1">
                  مشاهده پروژه‌ها
                </ButtonLink>
                <ButtonLink href={`/projects/${featured.id}`} variant="outline" size="sm" className="flex-1">
                  جزئیات
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
