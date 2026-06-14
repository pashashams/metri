"use client";

import Link from "next/link";
import { Wallet, TrendingUp, Banknote, Ruler, FileText, BarChart3, Repeat, ShieldAlert, ArrowLeft } from "lucide-react";

import { toman, faNum, cn } from "@/lib/utils";
import { shortToman } from "@/lib/utils";
import { KpiCard } from "@/components/cards";
import { ChartCard, LineChart, DonutChart } from "@/components/charts";
import { ButtonLink } from "@/components/ui/Button";
import { HoldingsTable, ActivityItem, Panel, ViewAllLink } from "@/components/dashboard/widgets";
import { ApiGate, EmptyState } from "@/components/ui/ApiStates";
import { useDashboard } from "@/hooks/use-dashboard";
import { mapHolding } from "@/lib/api/mappers";
import { shortMonthLabel, formatPersianDate } from "@/lib/api/formatters";
import { normalizeKycState, KYC_STATE_META } from "@/lib/api/kyc";
import type { RecentActivity } from "@/lib/api/types";

const DONUT_COLORS = ["#2b2b2b", "#8a8275", "#cfc6b4", "#7c8a7e", "#b9a88f", "#9aa0a6"];

function activityToItem(a: RecentActivity) {
  const amount = typeof a.amount === "number" ? a.amount : undefined;
  return {
    title: a.title,
    amount: amount !== undefined ? `${amount >= 0 ? "+" : "−"}${toman(Math.abs(amount))}` : undefined,
    positive: amount !== undefined ? amount >= 0 : undefined,
    time: formatPersianDate(a.date),
  };
}

export function DashboardView() {
  const { data, loading, error, errorCode, refetch } = useDashboard();
  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch, loadingRows: 4 });
  if (gate) return gate;
  const d = data!;
  const s = d.summary;

  const series = d.portfolioGrowth.series
    .filter((p) => p.value > 0 || d.portfolioGrowth.series.length > 1)
    .map((p, i) => ({ month: shortMonthLabel(p.date) || faNum(i + 1), value: p.value }));

  const donut = d.allocation.allocation.map((a, i) => ({
    label: a.projectName,
    value: a.percent,
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));

  const holdings = d.activeInvestments.items.map(mapHolding);
  const activities = d.activities.items.slice(0, 6).map(activityToItem);

  const kycState = normalizeKycState(s.user?.kycStatus);
  const kycMeta = KYC_STATE_META[kycState];

  return (
    <>
      {/* KYC pending action — shown until verified */}
      {!kycMeta.isVerified && (
        <Link
          href="/app/kyc"
          className="flex items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-warning-border/60 bg-warning-bg px-5 py-4 transition-colors hover:border-warning-border"
        >
          <span className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 shrink-0 text-foreground" strokeWidth={1.8} />
            <span className="text-[13.5px] leading-6 text-foreground">
              {kycMeta.message} برای خرید متری و برداشت وجه، احراز هویت لازم است.
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-[13px] font-semibold text-foreground">
            تکمیل احراز هویت <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          </span>
        </Link>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={<Wallet className="h-5 w-5" strokeWidth={1.7} />} label="ارزش کل دارایی‌ها" value={toman(s.totalAssetValue)} sub="ارزش پرتفوی شما" />
        <KpiCard icon={<TrendingUp className="h-5 w-5" strokeWidth={1.7} />} label="بازده کل" value={`${faNum(s.totalReturnPercent, 1)}٪`} sub="بازده محقق‌شده" />
        <KpiCard icon={<Banknote className="h-5 w-5" strokeWidth={1.7} />} label="درآمد اجاره" value={toman(s.monthlyIncome)} sub="مجموع اجاره دریافتی" />
        <KpiCard icon={<Ruler className="h-5 w-5" strokeWidth={1.7} />} label="متر تحت مالکیت" value={`${faNum(s.ownedMeters, 2)} متر`} sub={`در ${faNum(s.activeProjectCount)} پروژه`} />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <ChartCard title="روند رشد ارزش دارایی‌ها">
          {series.length > 1 ? (
            <LineChart data={series} />
          ) : (
            <EmptyState message="پس از اولین سرمایه‌گذاری، روند رشد در اینجا نمایش داده می‌شود." className="border-0 bg-transparent py-10" />
          )}
        </ChartCard>

        <ChartCard title="توزیع دارایی‌ها بر اساس پروژه">
          {donut.length ? (
            <DonutChart data={donut} centerLabel="ارزش کل" centerValue={shortToman(d.allocation.totalValue)} />
          ) : (
            <EmptyState message="هنوز دارایی‌ای ثبت نشده است." className="border-0 bg-transparent py-10" />
          )}
        </ChartCard>
      </div>

      {/* Active investments */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[18px] font-extrabold text-foreground">سرمایه‌گذاری‌های فعال</h2>
          <ViewAllLink href="/app/portfolio">مشاهده همه</ViewAllLink>
        </div>
        {holdings.length ? (
          <HoldingsTable rows={holdings} />
        ) : (
          <EmptyState message="هنوز سرمایه‌گذاری فعالی ندارید." />
        )}
      </section>

      {/* Bottom grid */}
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {/* CTA */}
        <div className="flex flex-col justify-between rounded-[var(--radius-lg)] border border-border bg-surface-warm p-6 shadow-card">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-foreground text-primary-foreground">
              <Repeat className="h-5 w-5" strokeWidth={1.7} />
            </div>
            <h3 className="mt-4 text-[16px] font-extrabold text-foreground">سرمایه‌گذاری جدید</h3>
            <p className="mt-1 text-[13px] leading-6 text-muted">پروژه‌های باز برای سرمایه‌گذاری را ببینید و پرتفوی خود را گسترش دهید.</p>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <ButtonLink href="/projects" size="sm" className="w-full">مشاهده پروژه‌ها</ButtonLink>
            <ButtonLink href="/app/sell-requests" variant="outline" size="sm" className="w-full">بازار ثانویه</ButtonLink>
          </div>
        </div>

        {/* Recent activity */}
        <Panel title="آخرین فعالیت‌ها" action={<ViewAllLink href="/app/wallet">مشاهده</ViewAllLink>} bodyClassName="py-1">
          {activities.length ? (
            <div className="divide-y divide-border">
              {activities.map((a, i) => (
                <ActivityItem key={i} item={a} />
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-[13px] text-muted">فعالیتی ثبت نشده است.</p>
          )}
        </Panel>

        {/* Quick links */}
        <Panel title="دسترسی سریع" bodyClassName="space-y-2.5">
          {[
            { href: "/app/wallet", label: "کیف پول و تراکنش‌ها", icon: <Wallet className="h-4 w-4" strokeWidth={1.7} /> },
            { href: "/app/documents", label: "اسناد و مدارک", icon: <FileText className="h-4 w-4" strokeWidth={1.7} /> },
            { href: "/app/reports", label: "گزارش‌ها", icon: <BarChart3 className="h-4 w-4" strokeWidth={1.7} /> },
            { href: "/app/profile", label: "پروفایل و احراز هویت", icon: <Banknote className="h-4 w-4" strokeWidth={1.7} /> },
          ].map((l) => (
            <ButtonLink key={l.href} href={l.href} variant="outline" size="sm" className={cn("w-full justify-between")}>
              <span className="flex items-center gap-2">{l.icon} {l.label}</span>
            </ButtonLink>
          ))}
        </Panel>
      </div>
    </>
  );
}
