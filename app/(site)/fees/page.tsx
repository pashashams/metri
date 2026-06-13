import { Info } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { BreadcrumbSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import { faNum, toman } from "@/lib/utils";
import { FEES_INTRO, FEES_MVP_NOTE, FEE_EXAMPLES } from "@/lib/content/fees";
import { FEE_RULES, FEE_DISCLAIMER, type FeeStatus } from "@/lib/fees/fee-config";
import { buildPurchaseBreakdown, saleFee, feeRateLabel } from "@/lib/fees/calculate-fees";

export const metadata = buildMetadata({
  title: "کارمزدها",
  description:
    "فهرست کامل کارمزدها و هزینه‌های متری به‌همراه نمونهٔ محاسبه؛ شفاف و بدون هزینهٔ پنهان.",
  path: "/fees",
});

const STATUS_META: Record<FeeStatus, { label: string; tone: "success" | "muted" | "neutral" }> = {
  active: { label: "فعال", tone: "neutral" },
  waived: { label: "بدون کارمزد", tone: "success" },
  planned: { label: "به‌زودی", tone: "muted" },
  passthrough: { label: "هزینهٔ واقعی", tone: "muted" },
};

export default function FeesPage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "کارمزدها", path: "/fees" },
        ]}
      />

      <header className="max-w-2xl">
        <p className="text-[13px] font-semibold text-gold">{FEES_INTRO.eyebrow}</p>
        <h1 className="mt-3 text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
          {FEES_INTRO.title}
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">{FEES_INTRO.description}</p>
      </header>

      {/* Current-state note — keeps the schedule honest vs. what's charged today */}
      <div className="mt-7 flex items-start gap-3 rounded-[var(--radius-md)] border border-gold-line bg-gold-soft p-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.9} />
        <p className="text-[13.5px] leading-7 text-foreground">{FEES_MVP_NOTE}</p>
      </div>

      {/* Fee schedule */}
      <section className="mt-10">
        <h2 className="text-[18px] font-extrabold text-foreground">نرخنامهٔ کارمزدها</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {FEE_RULES.map((rule) => {
            const status = STATUS_META[rule.status];
            return (
              <Card key={rule.key} className="flex flex-col gap-3 p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[15.5px] font-bold text-foreground">{rule.label}</h3>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[22px] font-extrabold tracking-tight text-foreground tnum">
                    {feeRateLabel(rule)}
                  </span>
                  <span className="text-[12.5px] text-muted">{rule.short}</span>
                </div>
                <p className="text-[13px] leading-6 text-muted">{rule.description}</p>
                <p className="mt-auto border-t border-border pt-3 text-[12px] text-muted-foreground">
                  زمان اعمال: {rule.appliesAt}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Worked examples */}
      <section className="mt-12">
        <h2 className="text-[18px] font-extrabold text-foreground">نمونهٔ محاسبهٔ کارمزد</h2>
        <p className="mt-2 text-[14px] leading-7 text-muted">
          ارقام زیر صرفاً برای نمایش نحوهٔ محاسبه است. کارمزد دقیق هر تراکنش پیش از تأیید نهایی به شما
          نمایش داده می‌شود.
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {FEE_EXAMPLES.map((ex) => {
            const b = buildPurchaseBreakdown(ex.amount / ex.pricePerMeter, ex.pricePerMeter);
            const illustrativeSale = saleFee(ex.amount);
            return (
              <Card key={ex.key} className="p-6">
                <h3 className="text-[15.5px] font-bold text-foreground">{ex.title}</h3>
                <p className="mt-1 text-[12.5px] text-muted">{ex.note}</p>
                <dl className="mt-5 space-y-3 text-[13.5px]">
                  <Row label="مبلغ سرمایه‌گذاری" value={toman(b.gross)} />
                  <Row label="قیمت هر متر" value={toman(b.pricePerMeter)} />
                  <Row label="متر تقریبی" value={`${faNum(b.meters, 2)} متر`} />
                  <Row label="کارمزد خرید" value={b.fee === 0 ? "بدون کارمزد" : toman(b.fee)} />
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <dt className="font-semibold text-foreground">مبلغ قابل پرداخت</dt>
                    <dd className="text-[15px] font-extrabold text-foreground tnum">{toman(b.payable)}</dd>
                  </div>
                  <Row
                    label="کارمزد فروش (در صورت فروش بعدی)"
                    value={toman(illustrativeSale)}
                    muted
                  />
                </dl>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="mt-10 flex items-start gap-3 rounded-[var(--radius-md)] border border-border bg-surface-soft p-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
        <p className="text-[13px] leading-7 text-muted">{FEE_DISCLAIMER}</p>
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className={muted ? "text-muted tnum" : "font-semibold text-foreground tnum"}>{value}</dd>
    </div>
  );
}
