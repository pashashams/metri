"use client";

import { FileText, BadgeCheck, Download } from "lucide-react";

import { Panel } from "@/components/dashboard/widgets";
import { ApiGate, EmptyState } from "@/components/ui/ApiStates";
import { useUserDocuments } from "@/hooks/use-documents";
import { useUserReports } from "@/hooks/use-reports";
import type { ApiDocument, ApiReport } from "@/lib/api/types";
import { formatPersianDate } from "@/lib/api/formatters";

const DOC_TYPE_FA: Record<string, string> = {
  License: "مجوزها", Contract: "قراردادها", Ownership: "اسناد مالکیت",
  Permit: "پروانه‌ها", Financial: "اسناد مالی", Progress: "گزارش پیشرفت", Other: "سایر اسناد",
};
const REPORT_TYPE_FA: Record<string, string> = {
  "Monthly Progress": "گزارش‌های ماهانه", Financial: "گزارش‌های مالی",
  Construction: "گزارش ساخت‌وساز", Rent: "گزارش‌های اجاره", Exit: "گزارش خروج",
};

function DownloadBtn({ file }: { file: string | null }) {
  if (file) {
    return (
      <a href={file} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-surface-soft">
        <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> دانلود
      </a>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-muted">
      <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> —
    </span>
  );
}

function groupBy<T>(items: T[], key: (t: T) => string): Record<string, T[]> {
  return items.reduce((acc, item) => {
    const k = key(item);
    (acc[k] ??= []).push(item);
    return acc;
  }, {} as Record<string, T[]>);
}

export function DocumentsView() {
  const { data, loading, error, errorCode, refetch } = useUserDocuments();
  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch });
  if (gate) return gate;
  const items = data?.items ?? [];
  if (items.length === 0) return <EmptyState message="سندی برای نمایش وجود ندارد." />;

  const groups = groupBy<ApiDocument>(items, (d) => DOC_TYPE_FA[d.type] ?? d.type);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {Object.entries(groups).map(([title, docs]) => (
        <Panel key={title} title={title} bodyClassName="py-1">
          <div className="divide-y divide-border">
            {docs.map((it) => (
              <div key={it.name} className="flex items-center justify-between gap-3 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-soft text-muted">
                    <FileText className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                  <div className="flex items-center gap-1.5 text-[13px] font-medium text-foreground">
                    {it.title}
                    {it.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-success" strokeWidth={2} />}
                  </div>
                </div>
                <DownloadBtn file={it.file} />
              </div>
            ))}
          </div>
        </Panel>
      ))}
    </div>
  );
}

export function ReportsView() {
  const { data, loading, error, errorCode, refetch } = useUserReports();
  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch });
  if (gate) return gate;
  const items = data?.items ?? [];
  if (items.length === 0) return <EmptyState message="گزارشی برای نمایش وجود ندارد." />;

  const groups = groupBy<ApiReport>(items, (r) => REPORT_TYPE_FA[r.reportType] ?? r.reportType);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {Object.entries(groups).map(([title, reports]) => (
        <Panel key={title} title={title} bodyClassName="py-1">
          <div className="divide-y divide-border">
            {reports.map((it) => (
              <div key={it.name} className="flex items-center justify-between gap-3 py-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-soft text-muted">
                    <FileText className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                  <div>
                    <div className="text-[13px] font-medium leading-5 text-foreground">{it.reportTitle}</div>
                    <div className="mt-0.5 text-[11px] text-muted tnum">
                      {it.reportPeriod || formatPersianDate(it.publishedAt)}
                    </div>
                  </div>
                </div>
                <DownloadBtn file={it.file} />
              </div>
            ))}
          </div>
        </Panel>
      ))}
    </div>
  );
}
