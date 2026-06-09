import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------- StatCard ------------------------------- */
/** Compact stat for the public "in a glance" strip. */
export function StatCard({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-card">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-soft text-foreground">
        {icon}
      </div>
      <div>
        <div className="text-2xl font-extrabold tracking-tight text-foreground tnum">{value}</div>
        <div className="mt-1 text-[13px] text-muted">{label}</div>
      </div>
    </div>
  );
}

/* -------------------------------- KpiCard ------------------------------- */
/** Dashboard KPI card with icon, big figure and delta. */
export function KpiCard({
  icon,
  label,
  value,
  sub,
  delta,
  up = true,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  delta?: string;
  up?: boolean;
}) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5 shadow-card transition-shadow hover:shadow-soft">
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-surface-soft text-foreground">
          {icon}
        </div>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[12px] font-semibold",
              up ? "bg-success/10 text-success" : "bg-danger/10 text-danger",
            )}
          >
            {up ? (
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            {delta}
          </span>
        )}
      </div>
      <div className="mt-4 text-[13px] text-muted">{label}</div>
      <div className="mt-1 text-[26px] font-extrabold leading-tight tracking-tight text-foreground tnum">
        {value}
      </div>
      <div className="mt-1 text-[12px] text-muted-foreground">{sub}</div>
    </div>
  );
}

/* ------------------------------ FeatureCard ----------------------------- */
export function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-border bg-surface text-foreground">
        {icon}
      </div>
      <h3 className="text-[15px] font-bold text-foreground">{title}</h3>
      <p className="text-[13.5px] leading-6 text-muted">{description}</p>
    </div>
  );
}

/* ------------------------------- StepCard ------------------------------- */
export function StepCard({
  step,
  icon,
  title,
  description,
}: {
  step: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="relative flex h-full flex-col gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card">
      <div className="flex items-center justify-between">
        <span className="num-badge tnum">{step}</span>
        <span className="text-muted">{icon}</span>
      </div>
      <h3 className="text-[16px] font-bold text-foreground">{title}</h3>
      <p className="text-[13.5px] leading-6 text-muted">{description}</p>
    </div>
  );
}
