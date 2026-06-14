"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Wallet, ShieldAlert, FileText, Download } from "lucide-react";

import { toman, faNum, faPercent, cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/primitives";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { RiskBadge } from "@/components/ui/RiskBadge";
import { ApiGate } from "@/components/ui/ApiStates";
import { useProjectDetail } from "@/hooks/use-projects";
import { useWalletSummary } from "@/hooks/use-wallet";
import { useAuth } from "@/hooks/use-auth";
import { mapProject } from "@/lib/api/mappers";
import { buildPurchaseBreakdown } from "@/lib/fees/calculate-fees";
import { formatPersianDate } from "@/lib/api/formatters";
import { normalizeKycState, KYC_STATE_META } from "@/lib/api/kyc";

import { AppPageHeader } from "./AppPageHeader";
import { AppStatusBadge } from "./AppStatusBadge";

export function AppProjectDetail({ slug }: { slug: string }) {
  const { data, loading, error, errorCode, refetch } = useProjectDetail(slug);
  const wallet = useWalletSummary();
  const auth = useAuth();
  const [meters, setMeters] = useState(1);

  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch });
  if (gate) return gate;

  const detail = data!;
  const p = mapProject(detail.project);
  const breakdown = buildPurchaseBreakdown(meters, p.pricePerMeter);
  const estAnnualIncome = Math.round((breakdown.gross * p.expectedReturn) / 100);

  const balance = wallet.data?.balance ?? null;
  const insufficient = balance !== null && breakdown.payable > balance;
  const kycMeta = KYC_STATE_META[normalizeKycState(auth.data?.kycStatus)];

  const facts = [
    { label: "قیمت هر متر", value: toman(p.pricePerMeter) },
    { label: "بازده مورد انتظار", value: faPercent(p.expectedReturn) },
    { label: "حداقل سرمایه‌گذاری", value: p.minInvest > 0 ? toman(p.minInvest) : "—" },
    { label: "پیشرفت ساخت", value: faPercent(p.construction) },
    { label: "سازنده", value: p.developerName || "—" },
    { label: "تحویل", value: p.completion || "—" },
  ];

  return (
    <div>
      <AppPageHeader title={p.title} subtitle={p.location} backHref="/app/projects" />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {p.riskLevel && <RiskBadge level={p.riskLevel} />}
        <AppStatusBadge tone="gold">{faPercent(p.funding)} تأمین سرمایه</AppStatusBadge>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Content */}
        <div className="space-y-5">
          <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
            <PropertyImage src={p.image} alt={p.title} className="aspect-[16/9] w-full" />
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between text-[12.5px]">
                <span className="text-muted">تأمین سرمایه</span>
                <span className="font-bold text-foreground tnum">{faPercent(p.funding)}</span>
              </div>
              <ProgressBar value={p.funding} />
              {p.description && (
                <p className="mt-5 text-[13.5px] leading-7 text-muted">{p.description}</p>
              )}
            </div>
          </div>

          {/* Key facts */}
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card">
            <h2 className="mb-3 text-[15px] font-bold text-foreground">مشخصات پروژه</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col">
                  <span className="text-[11.5px] text-muted">{f.label}</span>
                  <span className="mt-0.5 text-[13.5px] font-semibold text-foreground tnum">{f.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Documents */}
          {detail.documents.length > 0 && (
            <DocList
              title="اسناد پروژه"
              rows={detail.documents.map((d) => ({ key: d.name, title: d.title, meta: null, file: d.file }))}
            />
          )}

          {/* Reports */}
          {detail.reports.length > 0 && (
            <DocList
              title="گزارش‌های پروژه"
              rows={detail.reports.map((r) => ({
                key: r.name,
                title: r.reportTitle,
                meta: r.reportPeriod || formatPersianDate(r.publishedAt),
                file: r.file,
              }))}
            />
          )}
        </div>

        {/* Invest CTA */}
        <aside className="lg:sticky lg:top-[76px] lg:h-fit">
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card">
            <h2 className="text-[15px] font-bold text-foreground">محاسبهٔ سرمایه‌گذاری</h2>

            {/* Ownership calculator */}
            <div className="mt-4 flex items-center justify-center gap-4 rounded-[var(--radius-md)] border border-border bg-surface-muted py-5">
              <button
                onClick={() => setMeters((m) => Math.max(0.5, +(m - 0.5).toFixed(1)))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-surface-soft"
                aria-label="کاهش متراژ"
              >
                <Minus className="h-4 w-4" />
              </button>
              <div className="text-center">
                <div className="text-[28px] font-extrabold text-foreground tnum">{faNum(meters, 1)}</div>
                <div className="text-[11.5px] text-muted">متر مربع</div>
              </div>
              <button
                onClick={() => setMeters((m) => +(m + 0.5).toFixed(1))}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-surface-soft"
                aria-label="افزایش متراژ"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[1, 3, 5, 10].map((m) => (
                <button
                  key={m}
                  onClick={() => setMeters(m)}
                  className={cn("chip tnum", meters === m && "border-foreground bg-surface-soft font-semibold")}
                >
                  {faNum(m)} متر
                </button>
              ))}
            </div>

            {/* Breakdown */}
            <div className="mt-4 divide-y divide-border rounded-[var(--radius-md)] border border-border">
              {[
                { l: "مبلغ سرمایه‌گذاری", v: toman(breakdown.gross) },
                { l: "کارمزد خرید", v: breakdown.fee > 0 ? toman(breakdown.fee) : "بدون کارمزد" },
                { l: "بازده تقریبی سالانه", v: toman(estAnnualIncome), accent: true },
              ].map((r) => (
                <div key={r.l} className="flex items-center justify-between px-3.5 py-2.5 text-[12.5px]">
                  <span className="text-muted">{r.l}</span>
                  <span className={cn("font-semibold tnum", r.accent ? "text-success" : "text-foreground")}>{r.v}</span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-surface-soft px-3.5 py-3 text-[13.5px]">
                <span className="font-bold text-foreground">مبلغ قابل پرداخت</span>
                <span className="font-extrabold text-foreground tnum">{toman(breakdown.payable)}</span>
              </div>
            </div>

            {/* Wallet balance */}
            <div className="mt-3 flex items-center justify-between rounded-[var(--radius-sm)] bg-surface-muted px-3.5 py-2.5 text-[12.5px]">
              <span className="flex items-center gap-1.5 text-muted">
                <Wallet className="h-4 w-4" strokeWidth={1.7} /> موجودی کیف پول
              </span>
              <span className="font-bold text-foreground tnum">{balance !== null ? toman(balance) : "—"}</span>
            </div>
            {insufficient && (
              <p className="mt-2 text-[12px] text-muted">
                موجودی کافی نیست.{" "}
                <Link href="/app/wallet" className="font-semibold text-foreground hover:underline">
                  شارژ کیف پول
                </Link>
              </p>
            )}

            {auth.data?.isAuthenticated && !kycMeta.isVerified && (
              <p className="mt-3 flex items-start gap-2 rounded-[var(--radius-sm)] border border-warning-border/60 bg-warning-bg px-3 py-2.5 text-[12px] leading-6 text-foreground">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span>برای ادامه باید احراز هویت شما تأیید شده باشد.</span>
              </p>
            )}

            <ButtonLink href={`/app/invest?project=${p.id}`} size="lg" className="mt-4 w-full">
              ادامهٔ سرمایه‌گذاری
            </ButtonLink>

            <p className="mt-3 text-[11px] leading-5 text-muted">
              این محاسبه تقریبی است؛ مبلغ نهایی هنگام پرداخت از سامانه تأیید می‌شود. بازده تضمین‌شده نیست و نقدشوندگی فوری وجود ندارد.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function DocList({
  title,
  rows,
}: {
  title: string;
  rows: { key: string; title: string; meta: string | null; file: string | null }[];
}) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-[15px] font-bold text-foreground">{title}</h2>
      </div>
      <div className="divide-y divide-border px-5">
        {rows.map((r) => (
          <div key={r.key} className="flex items-center justify-between gap-3 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-soft text-muted">
                <FileText className="h-4 w-4" strokeWidth={1.7} />
              </span>
              <div>
                <div className="text-[13px] font-medium leading-5 text-foreground">{r.title}</div>
                {r.meta && <div className="mt-0.5 text-[11px] text-muted tnum">{r.meta}</div>}
              </div>
            </div>
            {r.file ? (
              <a
                href={r.file}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-surface-soft"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> دانلود
              </a>
            ) : (
              <span className="text-[11.5px] text-muted">—</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
