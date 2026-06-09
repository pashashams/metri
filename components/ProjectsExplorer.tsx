"use client";

import { useState, useMemo } from "react";
import { LayoutGrid, Table2, ChevronDown, MapPin } from "lucide-react";
import type { Project } from "@/lib/data";
import { toman, faPercent, faNum, cn } from "@/lib/utils";
import { ProjectCard } from "@/components/ProjectCard";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { PropertyImage } from "@/components/ui/PropertyImage";

type Sort = "return" | "price-asc" | "price-desc" | "funding";

const SORTS: { value: Sort; label: string }[] = [
  { value: "return", label: "بیشترین بازده" },
  { value: "funding", label: "بیشترین تأمین سرمایه" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
];

export function ProjectsExplorer({ projects }: { projects: Project[] }) {
  const [view, setView] = useState<"cards" | "table">("cards");
  const [sort, setSort] = useState<Sort>("return");

  const sorted = useMemo(() => {
    const list = [...projects];
    switch (sort) {
      case "return": return list.sort((a, b) => b.expectedReturn - a.expectedReturn);
      case "funding": return list.sort((a, b) => b.funding - a.funding);
      case "price-asc": return list.sort((a, b) => a.pricePerMeter - b.pricePerMeter);
      case "price-desc": return list.sort((a, b) => b.pricePerMeter - a.pricePerMeter);
    }
  }, [projects, sort]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-muted">
          <span className="font-bold text-foreground tnum">{faNum(projects.length)}</span> پروژه یافت شد
        </p>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-10 appearance-none rounded-full border border-border bg-surface pl-9 pr-4 text-[13px] text-foreground focus:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
          </div>
          <div className="flex items-center rounded-full border border-border bg-surface p-1">
            <button
              onClick={() => setView("cards")}
              className={cn("flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] transition-colors", view === "cards" ? "bg-foreground text-primary-foreground" : "text-muted")}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.8} /> کارت‌ها
            </button>
            <button
              onClick={() => setView("table")}
              className={cn("flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] transition-colors", view === "table" ? "bg-foreground text-primary-foreground" : "text-muted")}
            >
              <Table2 className="h-3.5 w-3.5" strokeWidth={1.8} /> جدول
            </button>
          </div>
        </div>
      </div>

      {view === "cards" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right text-[13.5px]">
              <thead>
                <tr className="border-b border-border text-[12.5px] text-muted">
                  <th className="px-5 py-4 font-medium">پروژه</th>
                  <th className="px-3 py-4 font-medium">قیمت هر متر</th>
                  <th className="px-3 py-4 font-medium">بازده سالانه</th>
                  <th className="px-3 py-4 font-medium">تأمین سرمایه</th>
                  <th className="px-3 py-4 font-medium">وضعیت</th>
                  <th className="px-5 py-4 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sorted.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-surface-muted">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <PropertyImage src={p.image} alt={p.title} className="h-11 w-11 shrink-0 rounded-[10px]" />
                        <div>
                          <div className="font-semibold text-foreground">{p.title}</div>
                          <div className="mt-0.5 flex items-center gap-1 text-[12px] text-muted">
                            <MapPin className="h-3 w-3" strokeWidth={1.7} /> {p.location}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 tnum">{toman(p.pricePerMeter)}</td>
                    <td className="px-3 py-3.5 font-semibold text-success tnum">{faPercent(p.expectedReturn)}</td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={p.funding} className="w-24" />
                        <span className="text-[12px] text-muted tnum">{faPercent(p.funding)}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <Badge tone={p.status === "completed" ? "muted" : p.status === "new" ? "new" : "success"}>
                        {p.status === "completed" ? "تکمیل شده" : p.status === "new" ? "جدید" : "در حال تأمین"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <ButtonLink href={`/projects/${p.id}`} variant="outline" size="sm">جزئیات</ButtonLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div className="mt-10 flex items-center justify-center gap-2">
        <button className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted hover:bg-surface-soft">‹</button>
        {[1, 2, 3].map((n) => (
          <button
            key={n}
            className={cn("flex h-9 w-9 items-center justify-center rounded-full border text-[13px] tnum", n === 1 ? "border-foreground bg-foreground text-primary-foreground" : "border-border text-muted hover:bg-surface-soft")}
          >
            {faNum(n)}
          </button>
        ))}
        <button className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted hover:bg-surface-soft">›</button>
      </div>
    </div>
  );
}
