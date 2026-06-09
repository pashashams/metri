import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Error placeholder, mirroring EmptyState. Pass a client-side retry control via
 * `action` (e.g. a Button with onClick) where recovery is possible.
 */
export function ErrorState({
  icon,
  title = "خطایی رخ داد",
  description = "در دریافت اطلاعات مشکلی پیش آمد. لطفاً دوباره تلاش کنید.",
  action,
  className,
}: {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-danger/30 bg-danger/[0.03] px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-danger/25 bg-surface text-danger">
        {icon ?? <AlertTriangle className="h-6 w-6" strokeWidth={1.7} />}
      </div>
      <h3 className="text-base font-bold text-foreground">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
