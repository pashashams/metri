"use client";

import { Ruler, TrendingUp, Banknote, PieChart } from "lucide-react";

import { toman, faNum } from "@/lib/utils";
import { shortToman } from "@/lib/utils";
import { KpiCard } from "@/components/cards";
import { DonutChart } from "@/components/charts";
import { HoldingsTable, Panel } from "@/components/dashboard/widgets";
import { ProgressBar } from "@/components/ui/primitives";
import { ApiGate, EmptyState } from "@/components/ui/ApiStates";
import { useDashboard } from "@/hooks/use-dashboard";
import { mapHolding } from "@/lib/api/mappers";

const DONUT_COLORS = ["#2b2b2b", "#8a8275", "#cfc6b4", "#7c8a7e", "#b9a88f", "#9aa0a6"];

export function InvestmentsView() {
  const { data, loading, error, errorCode, refetch } = useDashboard();
  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch, loadingRows: 4 });
  if (gate) return gate;
  const d = data!;
  const s = d.summary;

  const holdings = d.activeInvestments.items.map(mapHolding);
  const maxValue = Math.max(1, ...holdings.map((h) => h.value));
  const donut = d.allocation.allocation.map((a, i) => ({
    label: a.projectName,
    value: a.percent,
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={<Ruler className="h-5 w-5" strokeWidth={1.7} />} label="کل متر تحت مالکیت" value={`${faNum(s.ownedMeters, 2)} متر`} sub={`در ${faNum(s.activeProjectCount)} پروژه`} />
        <KpiCard icon={<PieChart className="h-5 w-5" strokeWidth={1.7} />} label="ارزش کل دارایی‌ها" value={toman(s.totalAssetValue)} sub="ارزش پرتفوی" />
        <KpiCard icon={<TrendingUp className="h-5 w-5" strokeWidth={1.7} />} label="بازده کل" value={`${faNum(s.totalReturnPercent, 1)}٪`} sub="بازده محقق‌شده" />
        <KpiCard icon={<Banknote className="h-5 w-5" strokeWidth={1.7} />} label="درآمد اجاره" value={toman(s.monthlyIncome)} sub="مجموع دریافتی" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <Panel title="توزیع دارایی‌ها">
          {donut.length ? (
            <DonutChart data={donut} centerLabel="ارزش کل" centerValue={shortToman(d.allocation.totalValue)} size={180} />
          ) : (
            <EmptyState message="هنوز دارایی‌ای ندارید." className="border-0 bg-transparent py-8" />
          )}
        </Panel>

        <Panel title="خلاصه مالکیت" bodyClassName="space-y-4">
          {holdings.length ? (
            holdings.map((h) => (
              <div key={h.projectId}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-foreground">{h.title}</span>
                  <span className="text-muted tnum">{faNum(h.meters, 2)} متر · {toman(h.value)}</span>
                </div>
                <ProgressBar value={(h.value / maxValue) * 100} />
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-[13px] text-muted">هنوز سرمایه‌گذاری فعالی ندارید.</p>
          )}
        </Panel>
      </div>

      <section>
        <h2 className="mb-4 text-[18px] font-extrabold text-foreground">سرمایه‌گذاری‌های فعال</h2>
        {holdings.length ? <HoldingsTable rows={holdings} /> : <EmptyState message="سرمایه‌گذاری فعالی برای نمایش وجود ندارد." />}
      </section>
    </>
  );
}
