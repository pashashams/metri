"use client";

import { useState } from "react";
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, Hash, CreditCard, Loader2 } from "lucide-react";

import { toman, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/dashboard/widgets";
import { ApiGate, ApiErrorState } from "@/components/ui/ApiStates";
import { useWalletSummary, useWalletTransactions, createMockTopup } from "@/hooks/use-wallet";
import { mapTransaction } from "@/lib/api/mappers";
import { toPersianError } from "@/lib/api/errors";

export function WalletView() {
  const summary = useWalletSummary();
  const txns = useWalletTransactions({ page: 1, page_size: 20 });
  const [topupBusy, setTopupBusy] = useState(false);
  const [topupErr, setTopupErr] = useState<string | null>(null);

  async function handleTopup() {
    setTopupErr(null);
    setTopupBusy(true);
    try {
      await createMockTopup(100_000_000, `mock-topup-${Date.now()}`);
      summary.refetch();
      txns.refetch();
    } catch (err) {
      setTopupErr(toPersianError(err));
    } finally {
      setTopupBusy(false);
    }
  }

  const gate = ApiGate({
    loading: summary.loading,
    error: summary.error,
    errorCode: summary.errorCode,
    onRetry: summary.refetch,
  });
  if (gate) return gate;
  const s = summary.data!;

  const stats = [
    { l: "کل واریزی", v: toman(s.totalCredit), icon: <ArrowUpRight className="h-4 w-4 text-success" strokeWidth={2} /> },
    { l: "کل برداشت", v: toman(s.totalDebit), icon: <ArrowDownRight className="h-4 w-4 text-danger" strokeWidth={2} /> },
    { l: "موجودی فعلی", v: toman(s.balance), icon: <Wallet className="h-4 w-4 text-foreground" strokeWidth={1.7} /> },
    { l: "تعداد تراکنش", v: String(s.entryCount), icon: <Hash className="h-4 w-4 text-foreground" strokeWidth={1.7} /> },
  ];

  const rows = (txns.data?.items ?? []).map(mapTransaction);

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        {/* Balance card */}
        <div className="rounded-[var(--radius-lg)] border border-border bg-foreground p-6 text-primary-foreground shadow-card sm:p-7">
          <div className="flex items-center gap-2 text-white/70">
            <Wallet className="h-4 w-4" strokeWidth={1.7} />
            <span className="text-[13px]">موجودی کیف پول</span>
          </div>
          <div className="mt-3 text-[32px] font-extrabold tracking-tight tnum">{toman(s.balance)}</div>
          <div className="mt-1 text-[12.5px] text-white/60">موجودی قابل استفاده برای سرمایه‌گذاری</div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={handleTopup}
              disabled={topupBusy}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-[14px] font-medium text-foreground transition-colors hover:bg-surface-soft disabled:opacity-60"
            >
              {topupBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" strokeWidth={2} />}
              افزایش موجودی (آزمایشی)
            </button>
          </div>
          {topupErr && <p className="mt-3 text-[12px] text-rose-200">{topupErr}</p>}
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-4">
          {stats.map((st) => (
            <div key={st.l} className="rounded-[var(--radius-md)] border border-border bg-surface p-4 shadow-card">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-soft">{st.icon}</div>
              <div className="mt-3 text-[15px] font-extrabold text-foreground tnum">{st.v}</div>
              <div className="mt-0.5 text-[11.5px] text-muted">{st.l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Transactions */}
        <Panel title="تاریخچه تراکنش‌ها" bodyClassName="p-0">
          {txns.loading ? (
            <div className="p-6"><ApiGate loading error={null} /></div>
          ) : txns.error ? (
            <div className="p-6"><ApiErrorState message={txns.error} onRetry={txns.refetch} /></div>
          ) : rows.length === 0 ? (
            <p className="px-5 py-10 text-center text-[13px] text-muted">تراکنشی ثبت نشده است.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-right text-[13.5px]">
                <thead>
                  <tr className="border-b border-border text-[12.5px] text-muted">
                    <th className="px-5 py-3.5 font-medium">شرح تراکنش</th>
                    <th className="px-3 py-3.5 font-medium">تاریخ</th>
                    <th className="px-3 py-3.5 font-medium">مبلغ</th>
                    <th className="px-5 py-3.5 font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((t) => (
                    <tr key={t.id} className="transition-colors hover:bg-surface-muted">
                      <td className="px-5 py-3.5 font-medium text-foreground">{t.title}</td>
                      <td className="px-3 py-3.5 text-muted tnum">{t.date}</td>
                      <td className={cn("px-3 py-3.5 font-bold tnum", t.amount >= 0 ? "text-success" : "text-danger")}>
                        {t.amount >= 0 ? "+" : "−"}{toman(Math.abs(t.amount))}
                      </td>
                      <td className="px-5 py-3.5"><Badge tone="success">{t.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        {/* Payment methods (static placeholder — no backend payment-method API) */}
        <Panel title="روش‌های پرداخت" bodyClassName="space-y-3">
          <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-surface-muted p-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-foreground" strokeWidth={1.7} />
              <div>
                <div className="text-[13px] font-bold text-foreground">پرداخت از کیف پول</div>
                <div className="text-[11.5px] text-muted">شارژ آزمایشی برای محیط توسعه</div>
              </div>
            </div>
            <Badge tone="success">فعال</Badge>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={handleTopup} disabled={topupBusy}>
            <Plus className="h-3.5 w-3.5" strokeWidth={2} /> افزایش موجودی آزمایشی
          </Button>
        </Panel>
      </div>
    </>
  );
}
