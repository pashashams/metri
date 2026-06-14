"use client";

import { useMemo, useState } from "react";
import {
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  ArrowDownToLine,
  Hash,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { toman, cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ApiGate, LoadingState, ApiErrorState } from "@/components/ui/ApiStates";
import {
  useWalletSummary,
  useWalletTransactions,
  useWithdrawals,
  createMockTopup,
  requestWithdrawal,
} from "@/hooks/use-wallet";
import { mapTransaction } from "@/lib/api/mappers";
import { formatPersianDate } from "@/lib/api/formatters";
import { toPersianError } from "@/lib/api/errors";
import type { WithdrawalRequest, WithdrawalStatus } from "@/lib/api/types";

import { AppStatusBadge, type StatusTone } from "./AppStatusBadge";

/** Persian/Arabic digits → ASCII, strip non-numeric. */
function parseAmount(raw: string): number {
  const ascii = raw
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\d]/g, "");
  return ascii ? Number(ascii) : 0;
}

const WD_STATUS: Record<WithdrawalStatus, { label: string; tone: StatusTone }> = {
  Pending: { label: "در انتظار بررسی", tone: "warning" },
  Confirmed: { label: "تسویه‌شده", tone: "verified" },
  Cancelled: { label: "لغو شده", tone: "muted" },
  Failed: { label: "ناموفق", tone: "danger" },
  Refunded: { label: "بازگشت داده شد", tone: "muted" },
};

export function AppWalletView() {
  const summary = useWalletSummary();
  const txns = useWalletTransactions({ page: 1, page_size: 20 });
  const withdrawals = useWithdrawals({ page: 1, page_size: 20 });

  const [topupBusy, setTopupBusy] = useState(false);
  const [topupErr, setTopupErr] = useState<string | null>(null);
  const [wdAmount, setWdAmount] = useState("");
  const [wdBusy, setWdBusy] = useState(false);
  const [wdErr, setWdErr] = useState<string | null>(null);
  const [wdOk, setWdOk] = useState<string | null>(null);

  const wdItems = withdrawals.data?.items ?? [];
  const pendingTotal = useMemo(
    () => (withdrawals.data?.items ?? []).filter((w) => w.status === "Pending").reduce((a, w) => a + w.amount, 0),
    [withdrawals.data],
  );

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

  async function handleWithdraw() {
    setWdErr(null);
    setWdOk(null);
    const amount = parseAmount(wdAmount);
    if (amount <= 0) {
      setWdErr("مبلغ برداشت را وارد کنید.");
      return;
    }
    setWdBusy(true);
    try {
      await requestWithdrawal(amount, `withdraw-${Date.now()}`);
      setWdOk("درخواست برداشت ثبت شد و پس از بررسی مالی تسویه می‌شود.");
      setWdAmount("");
      withdrawals.refetch();
    } catch (err) {
      setWdErr(toPersianError(err));
    } finally {
      setWdBusy(false);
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
    { l: "کل واریز", v: toman(s.totalCredit), icon: <ArrowUpRight className="h-4 w-4 text-success" strokeWidth={2} /> },
    { l: "کل برداشت", v: toman(s.totalDebit), icon: <ArrowDownRight className="h-4 w-4 text-danger" strokeWidth={2} /> },
    { l: "تراکنش‌ها", v: String(s.entryCount), icon: <Hash className="h-4 w-4 text-foreground" strokeWidth={1.7} /> },
  ];

  const rows = (txns.data?.items ?? []).map(mapTransaction);

  return (
    <div className="space-y-5">
      {/* Balance hero */}
      <div className="overflow-hidden rounded-[var(--radius-lg)] bg-foreground text-primary-foreground shadow-card">
        <div className="h-[3px] w-full bg-gold/70" aria-hidden />
        <div className="p-6">
          <div className="flex items-center gap-2 text-white/60">
            <Wallet className="h-4 w-4" strokeWidth={1.7} />
            <span className="text-[12.5px]">موجودی کیف پول</span>
          </div>
          <div className="mt-2 text-[30px] font-extrabold tracking-tight tnum">{toman(s.balance)}</div>
          <div className="mt-1 text-[12px] text-white/55">موجودی قابل استفاده برای سرمایه‌گذاری</div>
          <button
            onClick={handleTopup}
            disabled={topupBusy}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-[13.5px] font-medium text-foreground transition-colors hover:bg-surface-soft disabled:opacity-60"
          >
            {topupBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" strokeWidth={2} />}
            افزایش موجودی (آزمایشی)
          </button>
          {topupErr && <p className="mt-3 text-[12px] text-rose-200">{topupErr}</p>}
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map((st) => (
          <div key={st.l} className="rounded-[var(--radius-md)] border border-border bg-surface p-3.5 shadow-card">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-soft">{st.icon}</div>
            <div className="mt-2.5 text-[13.5px] font-extrabold text-foreground tnum">{st.v}</div>
            <div className="mt-0.5 text-[11px] text-muted">{st.l}</div>
          </div>
        ))}
      </div>

      {/* Withdrawal request */}
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card">
        <h2 className="text-[15px] font-bold text-foreground">برداشت وجه</h2>
        <div className="mt-3 flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-surface-muted px-4 py-3">
          <span className="text-[12.5px] text-muted">موجودی قابل برداشت</span>
          <span className="text-[15px] font-extrabold text-foreground tnum">
            {toman(Math.max(0, s.balance - pendingTotal))}
          </span>
        </div>
        <label htmlFor="wd-amount" className="label mt-4">
          مبلغ برداشت (تومان)
        </label>
        <input
          id="wd-amount"
          className="input tnum"
          inputMode="numeric"
          placeholder="مثال: ۵۰,۰۰۰,۰۰۰"
          value={wdAmount}
          onChange={(e) => setWdAmount(e.target.value)}
        />
        <Button className="mt-3 w-full" onClick={handleWithdraw} disabled={wdBusy}>
          {wdBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowDownToLine className="h-4 w-4" strokeWidth={1.9} />}
          ثبت درخواست برداشت
        </Button>
        {wdOk && (
          <p className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border border-success/25 bg-success/10 px-3 py-2.5 text-[12.5px] leading-6 text-success">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.9} />
            {wdOk}
          </p>
        )}
        {wdErr && <p className="mt-2 text-[12px] text-danger">{wdErr}</p>}
        <p className="mt-3 text-[11.5px] leading-5 text-muted">
          برداشت آنی نیست؛ مبلغ پس از بررسی مالی به حساب بانکی ثبت‌شدهٔ شما واریز می‌شود.
        </p>
      </div>

      {/* Withdrawal requests */}
      <section>
        <h2 className="mb-3 text-[15px] font-bold text-foreground">درخواست‌های برداشت</h2>
        {withdrawals.loading ? (
          <LoadingState rows={2} />
        ) : withdrawals.error ? (
          <ApiErrorState message={withdrawals.error} onRetry={withdrawals.refetch} />
        ) : wdItems.length === 0 ? (
          <p className="rounded-[var(--radius-md)] border border-border bg-surface px-4 py-6 text-center text-[12.5px] text-muted shadow-card">
            درخواست برداشتی ثبت نشده است.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {wdItems.map((w: WithdrawalRequest) => {
              const meta = WD_STATUS[w.status];
              return (
                <li
                  key={w.name}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3.5 shadow-card"
                >
                  <div>
                    <div className="text-[14px] font-bold text-foreground tnum">{toman(w.amount)}</div>
                    <div className="mt-0.5 text-[11.5px] text-muted tnum">
                      {w.settledAt
                        ? `تسویه: ${formatPersianDate(w.settledAt)}`
                        : w.requestedAt
                          ? `ثبت: ${formatPersianDate(w.requestedAt)}`
                          : ""}
                    </div>
                  </div>
                  <AppStatusBadge tone={meta.tone}>{meta.label}</AppStatusBadge>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Transactions (list, not a table) */}
      <section>
        <h2 className="mb-3 text-[15px] font-bold text-foreground">تاریخچهٔ تراکنش‌ها</h2>
        {txns.loading ? (
          <LoadingState rows={3} />
        ) : txns.error ? (
          <ApiErrorState message={txns.error} onRetry={txns.refetch} />
        ) : rows.length === 0 ? (
          <p className="rounded-[var(--radius-md)] border border-border bg-surface px-4 py-6 text-center text-[12.5px] text-muted shadow-card">
            تراکنشی ثبت نشده است.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
            {rows.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-medium text-foreground">{t.title}</div>
                  <div className="mt-0.5 text-[11.5px] text-muted tnum">{t.date ? formatPersianDate(t.date) : ""}</div>
                </div>
                <span className={cn("shrink-0 text-[13.5px] font-bold tnum", t.amount >= 0 ? "text-success" : "text-danger")}>
                  {t.amount >= 0 ? "+" : "−"}
                  {toman(Math.abs(t.amount))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
