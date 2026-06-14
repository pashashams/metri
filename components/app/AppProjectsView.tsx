"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShieldAlert, ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";
import { ApiGate } from "@/components/ui/ApiStates";
import { useProjects } from "@/hooks/use-projects";
import { useAuth } from "@/hooks/use-auth";
import { mapProjectCard } from "@/lib/api/mappers";
import { normalizeKycState, KYC_STATE_META } from "@/lib/api/kyc";

import { AppProjectCard } from "./AppProjectCard";

const SORTS: { key: string; label: string }[] = [
  { key: "newest", label: "جدیدترین" },
  { key: "return_desc", label: "بیشترین بازده" },
  { key: "progress_desc", label: "نزدیک به تکمیل" },
];

export function AppProjectsView() {
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const { data, loading, error, errorCode, refetch } = useProjects({
    page: 1,
    page_size: 24,
    sort,
    ...(search ? { search } : {}),
  });

  const auth = useAuth();
  const kycMeta = KYC_STATE_META[normalizeKycState(auth.data?.kycStatus)];

  const items = (data?.items ?? []).map(mapProjectCard);

  return (
    <div className="space-y-4">
      {/* KYC reminder — investing needs a verified identity */}
      {auth.data?.isAuthenticated && !kycMeta.isVerified && (
        <Link
          href="/app/kyc"
          className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-warning-border/60 bg-warning-bg px-4 py-3 transition-colors hover:border-warning-border"
        >
          <span className="flex items-center gap-2.5 text-[12.5px] leading-5 text-foreground">
            <ShieldAlert className="h-4 w-4 shrink-0 text-foreground" strokeWidth={1.8} />
            برای خرید متری ابتدا احراز هویت خود را کامل کنید.
          </span>
          <ArrowLeft className="h-4 w-4 shrink-0 text-foreground" strokeWidth={1.8} />
        </Link>
      )}

      {/* Search + sort */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearch(term.trim());
        }}
        className="relative"
      >
        <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
        <input
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="input h-11 rounded-full bg-surface pr-10"
          placeholder="جستجوی پروژه، شهر یا محله…"
          aria-label="جستجوی پروژه‌ها"
        />
      </form>

      <div className="flex flex-wrap gap-2">
        {SORTS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSort(s.key)}
            className={cn("chip", sort === s.key && "border-foreground bg-surface-soft font-semibold")}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {ApiGate({
        loading,
        error,
        errorCode,
        onRetry: refetch,
        isEmpty: items.length === 0,
        loadingRows: 4,
      }) ?? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2">
          {items.map((p) => (
            <AppProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
