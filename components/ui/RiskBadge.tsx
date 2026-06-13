import { cn } from "@/lib/utils";
import { RISK_LEVELS, type RiskLevel } from "@/lib/content/risks";

const RISK_DOT: Record<RiskLevel, string> = {
  low: "bg-success",
  medium: "bg-gold",
  high: "bg-danger",
};

/**
 * Compact risk-level pill (low / medium / high), reused on project cards and
 * the dossier. Labels come from the shared risk content so they stay in sync.
 */
export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[12px] font-medium text-foreground",
        className,
      )}
    >
      <span className={cn("h-2 w-2 rounded-full", RISK_DOT[level])} />
      {RISK_LEVELS[level].label}
    </span>
  );
}
