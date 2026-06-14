import { cn } from "@/lib/utils";

/**
 * App-native status pill with a normalized tone set. Use for KYC / order /
 * sell-lifecycle states. `verified` uses the restrained pistachio accent;
 * everything else stays neutral/gold/amber. (Risk levels use RiskBadge.)
 */
export type StatusTone =
  | "neutral"
  | "verified"
  | "success"
  | "warning"
  | "danger"
  | "muted"
  | "gold";

const TONE: Record<StatusTone, { wrap: string; dot: string }> = {
  neutral: { wrap: "border-border bg-surface text-foreground", dot: "bg-foreground/60" },
  verified: { wrap: "border-pistachio-line bg-pistachio-soft text-foreground", dot: "bg-pistachio" },
  success: { wrap: "border-success/25 bg-success/10 text-success", dot: "bg-success" },
  warning: { wrap: "border-warning-border/60 bg-warning-bg text-foreground", dot: "bg-warning-border" },
  danger: { wrap: "border-danger/25 bg-danger/10 text-danger", dot: "bg-danger" },
  muted: { wrap: "border-border bg-surface-soft text-muted", dot: "bg-muted" },
  gold: { wrap: "border-gold-line bg-gold-soft text-foreground", dot: "bg-gold" },
};

export function AppStatusBadge({
  tone = "neutral",
  dot = true,
  className,
  children,
}: {
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const t = TONE[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium",
        t.wrap,
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}
