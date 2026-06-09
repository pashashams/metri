import Link from "next/link";
import { FileText, Download, ArrowUpRight, ArrowDownRight, ArrowLeft } from "lucide-react";
import type { Holding, Activity, Doc } from "@/lib/data";
import { toman, faNum, faPercent, cn } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Badge, ProgressBar } from "@/components/ui/primitives";

/* --------------------------- Dashboard header --------------------------- */
export function DashPageHeader({
  title,
  subtitle,
  updated,
  action,
}: {
  title: string;
  subtitle?: string;
  updated?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-[14.5px] leading-7 text-muted">{subtitle}</p>}
        {updated && <p className="mt-2 text-[12.5px] text-muted-foreground">آخرین بروزرسانی: {updated}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ------------------------- Holdings / project table --------------------- */
export function HoldingsTable({ rows }: { rows: Holding[] }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
      {/* desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-right text-[13.5px]">
          <thead>
            <tr className="border-b border-border text-[12.5px] text-muted">
              <th className="px-5 py-4 font-medium">پروژه</th>
              <th className="px-3 py-4 font-medium">شهر</th>
              <th className="px-3 py-4 font-medium">قیمت هر متر</th>
              <th className="px-3 py-4 font-medium">متر مالکیت</th>
              <th className="px-3 py-4 font-medium">ارزش روز</th>
              <th className="px-3 py-4 font-medium">بازده کل</th>
              <th className="px-3 py-4 font-medium">پیشرفت</th>
              <th className="px-5 py-4 font-medium">وضعیت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.projectId} className="transition-colors hover:bg-surface-muted">
                <td className="px-5 py-4">
                  <Link href={`/projects/${r.projectId}`} className="flex items-center gap-3">
                    <PropertyImage src={r.image} alt={r.title} className="h-10 w-10 shrink-0 rounded-[10px]" />
                    <span className="font-semibold text-foreground">{r.title}</span>
                  </Link>
                </td>
                <td className="px-3 py-4 text-muted">{r.city}</td>
                <td className="px-3 py-4 tnum">{toman(r.pricePerMeter)}</td>
                <td className="px-3 py-4 tnum">{faNum(r.meters, 2)} متر</td>
                <td className="px-3 py-4 font-semibold tnum">{toman(r.value)}</td>
                <td className="px-3 py-4 font-semibold text-success tnum">{faPercent(r.totalReturn, 1)}</td>
                <td className="px-3 py-4">
                  <div className="flex items-center gap-2">
                    <ProgressBar value={r.progress} className="w-20" />
                    <span className="text-[12px] text-muted tnum">{faPercent(r.progress)}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <Badge tone={r.status === "completed" ? "muted" : "success"}>
                    {r.status === "completed" ? "تکمیل شده" : "فعال"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* mobile cards */}
      <div className="divide-y divide-border lg:hidden">
        {rows.map((r) => (
          <Link key={r.projectId} href={`/projects/${r.projectId}`} className="block p-4">
            <div className="flex items-center gap-3">
              <PropertyImage src={r.image} alt={r.title} className="h-12 w-12 shrink-0 rounded-[12px]" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-bold text-foreground">{r.title}</span>
                  <Badge tone={r.status === "completed" ? "muted" : "success"}>
                    {r.status === "completed" ? "تکمیل شده" : "فعال"}
                  </Badge>
                </div>
                <div className="mt-0.5 text-[12px] text-muted">{r.city}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
              <div>
                <div className="text-muted">متر مالکیت</div>
                <div className="font-semibold text-foreground tnum">{faNum(r.meters, 2)}</div>
              </div>
              <div>
                <div className="text-muted">ارزش روز</div>
                <div className="font-semibold text-foreground tnum">{toman(r.value)}</div>
              </div>
              <div>
                <div className="text-muted">بازده کل</div>
                <div className="font-semibold text-success tnum">{faPercent(r.totalReturn, 1)}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <ProgressBar value={r.progress} />
              <span className="text-[11px] text-muted tnum">{faPercent(r.progress)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ ActivityItem ---------------------------- */
export function ActivityItem({ item }: { item: Activity }) {
  return (
    <div className="flex items-start justify-between gap-3 py-3.5">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            item.amount ? (item.positive ? "bg-success/10 text-success" : "bg-danger/10 text-danger") : "bg-surface-soft text-muted",
          )}
        >
          {item.amount ? (
            item.positive ? <ArrowUpRight className="h-4 w-4" strokeWidth={2} /> : <ArrowDownRight className="h-4 w-4" strokeWidth={2} />
          ) : (
            <FileText className="h-4 w-4" strokeWidth={1.7} />
          )}
        </span>
        <div>
          <p className="text-[13.5px] font-medium leading-5 text-foreground">{item.title}</p>
          <p className="mt-1 text-[12px] text-muted-foreground">{item.time}</p>
        </div>
      </div>
      {item.amount && (
        <span className={cn("shrink-0 text-[13px] font-bold tnum", item.positive ? "text-success" : "text-danger")}>
          {item.amount}
        </span>
      )}
    </div>
  );
}

/* ------------------------------ DocumentCard ---------------------------- */
export function DocumentRow({ doc, compact = false }: { doc: Doc; compact?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface-soft text-muted">
          <FileText className="h-4 w-4" strokeWidth={1.7} />
        </span>
        <div>
          <p className="text-[13px] font-medium leading-5 text-foreground">{doc.title}</p>
          {!compact && <p className="mt-0.5 text-[11.5px] text-muted-foreground">{doc.meta}</p>}
        </div>
      </div>
      <button className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-surface-soft">
        <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
        دانلود
      </button>
    </div>
  );
}

/* ------------------------------- MarketRow ------------------------------ */
export function MarketRow({ label, value, delta, up }: { label: string; value: string; delta: string; up: boolean }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <div className="text-[13px] text-muted">{label}</div>
        <div className="mt-0.5 text-[14.5px] font-bold text-foreground tnum">{value}</div>
      </div>
      <span className={cn("inline-flex items-center gap-0.5 text-[12.5px] font-semibold tnum", up ? "text-success" : "text-danger")}>
        {up ? <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} /> : <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={2} />}
        {delta}
      </span>
    </div>
  );
}

/* ------------------------------ Panel shell ----------------------------- */
export function Panel({
  title,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-[var(--radius-lg)] border border-border bg-surface shadow-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h3 className="text-[15px] font-bold text-foreground">{title}</h3>
          {action}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function ViewAllLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-foreground hover:text-muted">
      {children}
      <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
    </Link>
  );
}
