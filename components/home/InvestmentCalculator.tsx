"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, ArrowLeft, Info } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { faNum, toman } from "@/lib/utils";
import { buildPurchaseBreakdown } from "@/lib/fees/calculate-fees";

export interface CalculatorProject {
  id: string;
  title: string;
  pricePerMeter: number;
  minInvest: number;
}

/** Convert Persian/Arabic digits to ASCII and strip anything non-numeric. */
function parseAmount(raw: string): number {
  const ascii = raw
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\d]/g, "");
  return ascii ? Number(ascii) : 0;
}

const QUICK_AMOUNTS = [10_000_000, 50_000_000, 100_000_000];

/**
 * Pre-login investment calculator: amount → approximate meters/shares, with a
 * fee preview from the shared fee config. Purely client-side and informational;
 * the real charged amount is confirmed in the invest flow (backend-authoritative).
 */
export function InvestmentCalculator({ projects }: { projects: CalculatorProject[] }) {
  const [amountStr, setAmountStr] = useState("");
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");

  const selected = projects.find((p) => p.id === projectId) ?? projects[0];
  const amount = parseAmount(amountStr);

  const result = useMemo(() => {
    if (!selected || amount <= 0) return null;
    const meters = amount / selected.pricePerMeter;
    return buildPurchaseBreakdown(meters, selected.pricePerMeter);
  }, [amount, selected]);

  const belowMin = Boolean(selected && amount > 0 && amount < selected.minInvest);

  if (!selected) return null;

  return (
    <div className="overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface shadow-card">
      <div className="h-[3px] w-full bg-gold" aria-hidden />
      <div className="grid gap-0 lg:grid-cols-[1.05fr_1fr]">
        {/* Inputs */}
        <div className="border-b border-border p-7 sm:p-8 lg:border-b-0 lg:border-l">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-gold-line bg-gold-soft text-gold">
              <Calculator className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <div>
              <h2 className="text-[17px] font-extrabold text-foreground">محاسبه‌گر سرمایه‌گذاری متری</h2>
              <p className="text-[12.5px] text-muted">ببینید با مبلغ موردنظر، چند متر مالک می‌شوید.</p>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="calc-amount" className="label">
              مبلغ سرمایه‌گذاری (تومان)
            </label>
            <input
              id="calc-amount"
              className="input tnum text-[15px]"
              inputMode="numeric"
              placeholder="مثال: ۵۰,۰۰۰,۰۰۰"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              aria-describedby="calc-amount-hint"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAmountStr(String(q))}
                  className="chip text-[12.5px]"
                >
                  {faNum(q / 1_000_000)} میلیون
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="calc-project" className="label">
              پروژه
            </label>
            <select
              id="calc-project"
              className="input"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <p id="calc-amount-hint" className="mt-2 text-[12px] text-muted">
              قیمت هر متر در این پروژه: <span className="tnum">{toman(selected.pricePerMeter)}</span>
            </p>
          </div>
        </div>

        {/* Result */}
        <div className="flex flex-col justify-between bg-surface-soft p-7 sm:p-8">
          <div>
            <span className="text-[12.5px] font-medium text-muted">برآورد مالکیت شما</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-[34px] font-extrabold leading-none tracking-tight text-foreground tnum">
                {result ? faNum(result.meters, 2) : "۰"}
              </span>
              <span className="text-[15px] font-semibold text-muted">متر</span>
            </div>

            <dl className="mt-6 space-y-2.5 text-[13.5px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted">مبلغ سرمایه‌گذاری</dt>
                <dd className="font-semibold text-foreground tnum">{toman(result?.gross ?? 0)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">کارمزد خرید</dt>
                <dd className="font-semibold text-foreground tnum">
                  {result && result.fee > 0 ? toman(result.fee) : "بدون کارمزد"}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <dt className="font-semibold text-foreground">مبلغ قابل پرداخت</dt>
                <dd className="text-[15px] font-extrabold text-foreground tnum">{toman(result?.payable ?? 0)}</dd>
              </div>
            </dl>

            {belowMin && (
              <p className="mt-4 flex items-start gap-2 rounded-[var(--radius-sm)] border border-warning-border/60 bg-warning-bg px-3 py-2.5 text-[12px] leading-6 text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" strokeWidth={1.9} />
                حداقل سرمایه‌گذاری در این پروژه {toman(selected.minInvest)} است.
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2">
            <ButtonLink href={`/invest/${selected.id}`} size="lg" className="w-full rounded-[14px]">
              ادامه و سرمایه‌گذاری
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            </ButtonLink>
            <p className="text-center text-[11.5px] leading-5 text-muted">
              این برآورد تقریبی است؛ مبلغ نهایی هنگام ثبت سفارش تأیید می‌شود.{" "}
              <Link href="/auth/login" className="font-semibold text-foreground hover:underline">
                ورود
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
