import { Droplets, Clock, TrendingDown, Scale, XCircle } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { BreadcrumbSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import { RISKS_INTRO, RISK_CATEGORIES, RISK_LEVELS, NOT_GUARANTEED } from "@/lib/content/risks";

export const metadata = buildMetadata({
  title: "ریسک‌ها و شفافیت",
  description:
    "ریسک‌های سرمایه‌گذاری متری در ملک و آنچه تضمین نمی‌شود؛ نقدشوندگی، تأخیر، بازار و ریسک حقوقی.",
  path: "/risks",
});

const CATEGORY_ICON: Record<string, React.ReactNode> = {
  liquidity: <Droplets className="h-5 w-5" strokeWidth={1.7} />,
  delay: <Clock className="h-5 w-5" strokeWidth={1.7} />,
  market: <TrendingDown className="h-5 w-5" strokeWidth={1.7} />,
  legal: <Scale className="h-5 w-5" strokeWidth={1.7} />,
};

const LEVEL_DOT: Record<string, string> = {
  low: "bg-success",
  medium: "bg-gold",
  high: "bg-danger",
};

export default function RisksPage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "ریسک‌ها", path: "/risks" },
        ]}
      />

      <header className="max-w-2xl">
        <p className="text-[13px] font-semibold text-gold">{RISKS_INTRO.eyebrow}</p>
        <h1 className="mt-3 text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
          {RISKS_INTRO.title}
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">{RISKS_INTRO.description}</p>
      </header>

      {/* Risk categories */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {RISK_CATEGORIES.map((c) => (
          <Card key={c.key} className="flex flex-col gap-3 p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-warning-border/60 bg-warning-bg text-foreground">
              {CATEGORY_ICON[c.key]}
            </span>
            <h2 className="text-[16px] font-bold text-foreground">{c.title}</h2>
            <p className="text-[13.5px] leading-7 text-muted">{c.body}</p>
          </Card>
        ))}
      </section>

      {/* What is not guaranteed */}
      <section className="mt-12 rounded-[var(--radius-lg)] border border-warning-border/60 bg-warning-bg p-7 sm:p-9">
        <h2 className="text-[18px] font-extrabold text-foreground">چه چیزی تضمین نمی‌شود؟</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {NOT_GUARANTEED.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[14px] leading-7 text-foreground">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={1.8} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Risk levels */}
      <section className="mt-12">
        <h2 className="text-[18px] font-extrabold text-foreground">سطوح ریسک پروژه‌ها</h2>
        <p className="mt-2 text-[14px] leading-7 text-muted">
          هر پروژه با یکی از این سطوح ریسک مشخص می‌شود تا پیش از تصمیم، انتظارات روشنی داشته باشید.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {(Object.keys(RISK_LEVELS) as Array<keyof typeof RISK_LEVELS>).map((level) => (
            <Card key={level} className="flex flex-col gap-3 p-6">
              <div className="flex items-center gap-2.5">
                <span className={`h-2.5 w-2.5 rounded-full ${LEVEL_DOT[level]}`} />
                <h3 className="text-[15px] font-bold text-foreground">{RISK_LEVELS[level].label}</h3>
              </div>
              <p className="text-[13px] leading-6 text-muted">{RISK_LEVELS[level].description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
