import Link from "next/link";
import { ChevronRight } from "lucide-react";

/**
 * Compact section header for app screens — smaller and lighter than the
 * desktop DashPageHeader, with an optional back link for sub-screens.
 */
export function AppPageHeader({
  title,
  subtitle,
  action,
  backHref,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  backHref?: string;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="mb-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-muted transition-colors hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
            بازگشت
          </Link>
        )}
        <h1 className="text-[20px] font-extrabold tracking-tight text-foreground sm:text-[22px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-[13px] leading-6 text-muted">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
