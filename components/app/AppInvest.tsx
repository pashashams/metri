"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, TrendingUp } from "lucide-react";

import { toman, faPercent } from "@/lib/utils";
import { InvestFlow } from "@/components/InvestFlow";
import { ApiGate } from "@/components/ui/ApiStates";
import { useProjectDetail, useProjects } from "@/hooks/use-projects";
import { mapProject } from "@/lib/api/mappers";
import type { ApiProjectCard } from "@/lib/api/types";

import { AppPageHeader } from "./AppPageHeader";

function SelectorRow({ p }: { p: ApiProjectCard }) {
  return (
    <Link
      href={`/app/invest?project=${p.slug}`}
      className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-4 shadow-card transition-colors hover:border-gold-line hover:bg-surface-soft"
    >
      <div className="min-w-0">
        <div className="truncate text-[14px] font-bold text-foreground">{p.projectName}</div>
        <div className="mt-0.5 text-[12px] text-muted">{[p.neighborhood, p.city].filter(Boolean).join("، ")}</div>
        <div className="mt-2 flex items-center gap-3 text-[12px]">
          <span className="text-muted">
            هر متر <span className="font-bold text-foreground tnum">{toman(p.pricePerMeter)}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-success tnum">
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={2} />
            {faPercent(p.expectedAnnualReturnPercent)}
          </span>
        </div>
      </div>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-strong text-foreground">
        <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
      </span>
    </Link>
  );
}

export function AppInvest() {
  const params = useSearchParams();
  const slug = params.get("project");

  const detail = useProjectDetail(slug);
  const list = useProjects({ page: 1, page_size: 12, sort: "progress_desc" });

  // A project is selected → run the real order → payment → ownership flow.
  if (slug) {
    const gate = ApiGate({
      loading: detail.loading,
      error: detail.error,
      errorCode: detail.errorCode,
      onRetry: detail.refetch,
    });
    if (gate) {
      return (
        <div>
          <AppPageHeader title="سرمایه‌گذاری" backHref="/app/projects" />
          {gate}
        </div>
      );
    }
    const d = detail.data!;
    const project = mapProject(d.project);
    return (
      <div>
        <AppPageHeader
          title={`سرمایه‌گذاری در ${project.title}`}
          subtitle="مراحل امن خرید متری را تکمیل کنید. مبلغ نهایی توسط سامانه تأیید می‌شود."
          backHref={`/app/projects/${slug}`}
        />
        <InvestFlow project={project} projectName={d.project.name} backHref={`/app/projects/${slug}`} />
      </div>
    );
  }

  // No project chosen → pick one.
  const items = list.data?.items ?? [];
  return (
    <div>
      <AppPageHeader title="سرمایه‌گذاری" subtitle="یک پروژه را برای خرید متری انتخاب کنید." />
      {ApiGate({
        loading: list.loading,
        error: list.error,
        errorCode: list.errorCode,
        onRetry: list.refetch,
        isEmpty: items.length === 0,
        loadingRows: 4,
      }) ?? (
        <div className="space-y-2.5">
          {items.map((p) => (
            <SelectorRow key={p.slug} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}
