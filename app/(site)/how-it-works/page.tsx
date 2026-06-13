import Link from "next/link";
import { ShieldCheck, ListChecks, ArrowLeft, AlertTriangle } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/primitives";
import { BreadcrumbSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  HOW_IT_WORKS_INTRO,
  HOW_IT_WORKS_STEPS,
  HOW_IT_WORKS_REQUIREMENTS,
} from "@/lib/content/how-it-works";

export const metadata = buildMetadata({
  title: "چگونه کار می‌کند",
  description:
    "مسیر سرمایه‌گذاری متری در ملک، گام‌به‌گام: از ثبت‌نام و احراز هویت تا خرید متری و مشاهدهٔ دارایی.",
  path: "/how-it-works",
});

export default function HowItWorksPage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "چگونه کار می‌کند", path: "/how-it-works" },
        ]}
      />

      <header className="max-w-2xl">
        <p className="text-[13px] font-semibold text-gold">{HOW_IT_WORKS_INTRO.eyebrow}</p>
        <h1 className="mt-3 text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
          {HOW_IT_WORKS_INTRO.title}
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">{HOW_IT_WORKS_INTRO.description}</p>
      </header>

      {/* Steps — a real ordered sequence, so numbering carries meaning. */}
      <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {HOW_IT_WORKS_STEPS.map((step, i) => (
          <li key={step.key}>
            <Card className="flex h-full flex-col gap-4 p-6">
              <div className="flex items-center gap-3">
                <span className="num-badge tnum">{i + 1}</span>
                <h2 className="text-[16.5px] font-bold text-foreground">{step.title}</h2>
              </div>
              <p className="text-[13.5px] leading-6 text-muted">{step.summary}</p>
              <ul className="mt-1 space-y-2 border-t border-border pt-4">
                {step.details.map((d) => (
                  <li key={d} className="flex items-start gap-2 text-[13px] leading-6 text-muted">
                    <ArrowLeft className="mt-1 h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.8} />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ol>

      {/* Requirements + risk note */}
      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <Card className="p-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-gold-line bg-gold-soft text-gold">
              <ListChecks className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <h2 className="text-[16px] font-bold text-foreground">پیش از شروع چه چیزی لازم دارید؟</h2>
          </div>
          <ul className="mt-5 space-y-3">
            {HOW_IT_WORKS_REQUIREMENTS.map((r) => (
              <li key={r} className="flex items-start gap-2.5 text-[14px] leading-7 text-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.8} />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-warning-border/60 bg-warning-bg p-7">
          <div>
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-foreground" strokeWidth={1.7} />
              <h2 className="text-[16px] font-bold text-foreground">پیش از سرمایه‌گذاری بدانید</h2>
            </div>
            <p className="mt-4 text-[13.5px] leading-7 text-muted">
              سرمایه‌گذاری در املاک بدون ریسک نیست. نقدشوندگی فوری، سود ثابت یا بازده تضمین‌شده وعده داده
              نمی‌شود. پیش از خرید، ریسک‌ها و وضعیت هر پروژه را به‌دقت مطالعه کنید.
            </p>
          </div>
          <Link
            href="/risks"
            className="mt-5 inline-flex w-fit items-center gap-1.5 text-[14px] font-semibold text-foreground transition-colors hover:text-gold"
          >
            مطالعهٔ ریسک‌ها و شفافیت
            <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          </Link>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-12 flex flex-wrap items-center gap-3">
        <ButtonLink href="/projects" size="lg" className="rounded-[14px]">
          مشاهدهٔ پروژه‌ها
        </ButtonLink>
        <ButtonLink href="/auth/login" variant="outline" size="lg" className="rounded-[14px]">
          ورود / ثبت‌نام
        </ButtonLink>
      </div>
    </div>
  );
}
