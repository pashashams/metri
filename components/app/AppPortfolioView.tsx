"use client";

import Link from "next/link";
import { Ruler, PieChart, TrendingUp, Banknote, ArrowLeft, Info, Lock, Unlock } from "lucide-react";

import { toman, faNum, faPercent, shortToman } from "@/lib/utils";
import { DonutChart } from "@/components/charts";
import { ApiGate } from "@/components/ui/ApiStates";
import { useDashboard } from "@/hooks/use-dashboard";
import { formatPersianDate } from "@/lib/api/formatters";
import type { ActiveInvestment } from "@/lib/api/types";

import { AppEmptyState } from "./AppEmptyState";
import { AppStatusBadge } from "./AppStatusBadge";

const DONUT_COLORS = ["#2b2b2b", "#7A9166", "#b9a88f", "#8a8275", "#cfc6b4", "#9aa0a6"];

function isClosed(status: string) {
  return status === "Sold" || status === "Exited";
}

function HoldingCard({ lot }: { lot: ActiveInvestment }) {
  const closed = isClosed(lot.status);
  const canSell = !closed && lot.availableMeters > 0;
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/app/projects/${lot.project}`}
            className="truncate text-[14.5px] font-bold text-foreground hover:text-gold"
          >
            {lot.projectName}
          </Link>
          {lot.acquiredAt && (
            <div className="mt-0.5 text-[11.5px] text-muted tnum">خرید: {formatPersianDate(lot.acquiredAt)}</div>
          )}
        </div>
        <AppStatusBadge tone={closed ? "muted" : "verified"}>
          {closed ? "واگذارشده" : "تحت مالکیت"}
        </AppStatusBadge>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3">
        <Fact label="متر مالکیت" value={`${faNum(lot.ownedMeters, 2)} متر`} />
        <Fact label="ارزش خرید" value={toman(lot.totalAcquisitionAmount)} />
        <Fact label="قیمت هر متر" value={toman(lot.acquisitionPricePerMeter)} />
        <Fact
          label="وضعیت متر"
          value={
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-success">
                <Unlock className="h-3.5 w-3.5" strokeWidth={1.8} />
                {faNum(lot.availableMeters, 1)}
              </span>
              {lot.lockedMeters > 0 && (
                <span className="inline-flex items-center gap-1 text-muted">
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.8} />
                  {faNum(lot.lockedMeters, 1)}
                </span>
              )}
            </span>
          }
        />
      </div>

      {canSell && (
        <Link
          href="/app/sell-requests"
          className="mt-4 flex items-center justify-between rounded-[var(--radius-sm)] border border-border bg-surface-soft px-3.5 py-2.5 text-[12.5px] font-semibold text-foreground transition-colors hover:border-gold-line"
        >
          درخواست فروش این مالکیت
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
        </Link>
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <span className="text-[11.5px] text-muted">{label}</span>
      <span className="mt-0.5 text-[13px] font-semibold text-foreground tnum">{value}</span>
    </div>
  );
}

function StatTile({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-4 shadow-card">
      <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-surface-soft text-foreground">{icon}</div>
      <div className="mt-3 text-[11.5px] text-muted">{label}</div>
      <div className="mt-0.5 text-[16px] font-extrabold text-foreground tnum">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function AppPortfolioView() {
  const { data, loading, error, errorCode, refetch } = useDashboard();
  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch, loadingRows: 4 });
  if (gate) return gate;

  const d = data!;
  const s = d.summary;
  const holdings = d.activeInvestments.items;
  const donut = d.allocation.allocation.map((a, i) => ({
    label: a.projectName,
    value: a.percent,
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));

  return (
    <div className="space-y-5">
      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-3">
        <StatTile
          icon={<Ruler className="h-[18px] w-[18px]" strokeWidth={1.7} />}
          label="کل متر مالکیت"
          value={`${faNum(s.ownedMeters, 2)} متر`}
          sub={`در ${faNum(s.activeProjectCount)} پروژه`}
        />
        <StatTile icon={<PieChart className="h-[18px] w-[18px]" strokeWidth={1.7} />} label="ارزش کل دارایی‌ها" value={toman(s.totalAssetValue)} />
        <StatTile icon={<TrendingUp className="h-[18px] w-[18px]" strokeWidth={1.7} />} label="بازده کل" value={faPercent(s.totalReturnPercent, 1)} />
        <StatTile icon={<Banknote className="h-[18px] w-[18px]" strokeWidth={1.7} />} label="درآمد اجاره" value={toman(s.monthlyIncome)} />
      </div>

      {/* Allocation */}
      {donut.length > 0 && (
        <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card">
          <h2 className="mb-4 text-[15px] font-bold text-foreground">توزیع دارایی‌ها</h2>
          <DonutChart data={donut} centerLabel="ارزش کل" centerValue={shortToman(d.allocation.totalValue)} size={180} />
        </div>
      )}

      {/* Holdings */}
      <section>
        <h2 className="mb-3 text-[15px] font-bold text-foreground">پروژه‌های من</h2>
        {holdings.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {holdings.map((lot) => (
              <HoldingCard key={lot.name} lot={lot} />
            ))}
          </div>
        ) : (
          <AppEmptyState
            icon={<Ruler className="h-5 w-5" strokeWidth={1.7} />}
            title="هنوز دارایی‌ای ندارید"
            description="با خرید متری از پروژه‌های باز، مالکیت شما اینجا نمایش داده می‌شود."
            action={
              <Link href="/app/projects" className="btn-primary btn-sm">
                مشاهدهٔ پروژه‌ها
              </Link>
            }
          />
        )}
      </section>

      {/* Liquidity note */}
      <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-border bg-surface-soft px-4 py-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
        <p className="text-[12px] leading-6 text-muted">
          ارزش روز دارایی‌ها تخمینی است و فروش سهم متری به وجود خریدار در بازار ثانویه بستگی دارد؛ نقدشوندگی تضمین‌شده نیست.
        </p>
      </div>
    </div>
  );
}
