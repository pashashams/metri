"use client";

import Link from "next/link";
import { FileText, Download, Info } from "lucide-react";

import { toman } from "@/lib/utils";
import { Panel, ActivityItem, ViewAllLink } from "@/components/dashboard/widgets";
import { ApiGate } from "@/components/ui/ApiStates";
import { useDashboard } from "@/hooks/use-dashboard";
import { useHomepageData } from "@/hooks/use-projects";
import { useUserReports } from "@/hooks/use-reports";
import { mapProjectCard } from "@/lib/api/mappers";
import { formatPersianDate } from "@/lib/api/formatters";
import { normalizeKycState, KYC_STATE_META } from "@/lib/api/kyc";
import type { RecentActivity } from "@/lib/api/types";

import { AppSummaryCard } from "./AppSummaryCard";
import { AppGuidance } from "./AppGuidance";
import { AppHeroVisual } from "./AppHeroVisual";
import { AppHowItWorks } from "./AppHowItWorks";
import { AppFeatures } from "./AppFeatures";
import { AppTrust } from "./AppTrust";
import { QuickActions } from "./QuickActions";
import { AppProjectCard } from "./AppProjectCard";

function activityToItem(a: RecentActivity) {
  const amount = typeof a.amount === "number" ? a.amount : undefined;
  return {
    title: a.title,
    amount: amount !== undefined ? `${amount >= 0 ? "+" : "−"}${toman(Math.abs(amount))}` : undefined,
    positive: amount !== undefined ? amount >= 0 : undefined,
    time: formatPersianDate(a.date),
  };
}

function SectionTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[16px] font-extrabold text-foreground">{title}</h2>
      {href && <ViewAllLink href={href}>مشاهده همه</ViewAllLink>}
    </div>
  );
}

export function AppHome() {
  const dash = useDashboard();
  const home = useHomepageData();
  const reports = useUserReports();

  const gate = ApiGate({
    loading: dash.loading,
    error: dash.error,
    errorCode: dash.errorCode,
    onRetry: dash.refetch,
    loadingRows: 5,
  });
  if (gate) return gate;

  const d = dash.data!;
  const s = d.summary;
  const kycState = normalizeKycState(s.user?.kycStatus);
  const kycMeta = KYC_STATE_META[kycState];
  const firstName = (s.user?.fullName || "").split(" ")[0];

  const featured = (home.data?.featuredProjects ?? []).slice(0, 4).map(mapProjectCard);
  const activities = d.activities.items.slice(0, 5).map(activityToItem);
  const latestReports = (reports.data?.items ?? []).slice(0, 3);

  const hasReports = latestReports.length > 0;

  return (
    <div className="space-y-6 pb-4">
      {/* Welcome hero — warm, app-like intro with a calm product explanation */}
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card">
        <p className="text-[13px] text-muted">خوش آمدید{firstName ? "،" : ""}</p>
        {firstName && <h1 className="text-[21px] font-extrabold leading-tight text-foreground">{firstName}</h1>}
        <p className="mt-2 text-[12.5px] leading-6 text-muted">
          متری، اپلیکیشن سرمایه‌گذاری مرحله‌ای در پروژه‌های ملکی است؛ از انتخاب پروژه تا مشاهدهٔ اسناد و مدیریت دارایی.
        </p>
        <div className="mt-4">
          <AppHeroVisual />
        </div>
      </div>

      {/* Guided next-best-step — the app assistant (also surfaces KYC) */}
      <AppGuidance
        kycVerified={kycMeta.isVerified}
        walletBalance={s.walletBalance}
        ownedMeters={s.ownedMeters}
        hasReports={hasReports}
      />

      {/* Portfolio snapshot */}
      <AppSummaryCard
        totalAssetValue={s.totalAssetValue}
        walletBalance={s.walletBalance}
        ownedMeters={s.ownedMeters}
        activeProjectCount={s.activeProjectCount}
      />

      {/* Quick actions */}
      <QuickActions />

      {/* Guided journey — how to start */}
      <AppHowItWorks />

      {/* Feature discovery */}
      <AppFeatures />

      {/* Featured / recommended projects */}
      {featured.length > 0 && (
        <section>
          <SectionTitle title="پروژه‌های پیشنهادی" href="/app/projects" />
          <div className="grid grid-cols-1 gap-4">
            {featured.map((p) => (
              <AppProjectCard key={p.id} project={p} />
            ))}
          </div>
        </section>
      )}

      {/* Trust / traceability */}
      <AppTrust />

      {/* Latest reports */}
      <section>
        <Panel title="آخرین گزارش‌ها" action={<ViewAllLink href="/app/documents">آرشیو</ViewAllLink>} bodyClassName="py-1">
          {latestReports.length ? (
            <div className="divide-y divide-border">
              {latestReports.map((r) => (
                <div key={r.name} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-soft text-muted">
                      <FileText className="h-4 w-4" strokeWidth={1.7} />
                    </span>
                    <div>
                      <div className="text-[13px] font-medium leading-5 text-foreground">{r.reportTitle}</div>
                      <div className="mt-0.5 text-[11px] text-muted tnum">
                        {r.reportPeriod || formatPersianDate(r.publishedAt)}
                      </div>
                    </div>
                  </div>
                  {r.file && (
                    <a
                      href={r.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-surface-soft"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> دانلود
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-[12.5px] text-muted">هنوز گزارشی برای پروژه‌های شما منتشر نشده است.</p>
          )}
        </Panel>
      </section>

      {/* Recent activity */}
      <section>
        <Panel title="فعالیت‌های اخیر" action={<ViewAllLink href="/app/wallet">کیف پول</ViewAllLink>} bodyClassName="py-1">
          {activities.length ? (
            <div className="divide-y divide-border">
              {activities.map((a, i) => (
                <ActivityItem key={i} item={a} />
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-[12.5px] text-muted">هنوز فعالیتی ثبت نشده است.</p>
          )}
        </Panel>
      </section>

      {/* Risk / liquidity reminder */}
      <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-border bg-surface-soft px-4 py-3.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
        <p className="text-[12px] leading-6 text-muted">
          بازده مورد انتظار تضمین‌شده نیست و فروش سهم متری به وجود خریدار در بازار ثانویه بستگی دارد؛ نقدشوندگی فوری وجود ندارد.{" "}
          <Link href="/risks" className="font-semibold text-foreground hover:underline">
            مطالعهٔ ریسک‌ها
          </Link>
        </p>
      </div>
    </div>
  );
}
