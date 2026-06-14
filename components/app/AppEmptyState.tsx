import { cn } from "@/lib/utils";

/**
 * Compact, card-styled empty state tuned for app screens (less vertical bulk
 * than the public ui/primitives EmptyState). Used for honest "nothing here yet"
 * states, including backend gaps.
 */
export function AppEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-surface px-6 py-12 text-center shadow-card",
        className,
      )}
    >
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-soft text-muted">
          {icon}
        </div>
      )}
      <h3 className="text-[15px] font-bold text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-xs text-[13px] leading-6 text-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
