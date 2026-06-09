import { cn } from "@/lib/utils";

/**
 * Standard horizontal page gutter (max-w-container + responsive padding) via the
 * shared `.container-x` class. Use as the outer wrapper of page content.
 */
export function PageContainer({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("container-x", className)} {...props}>
      {children}
    </div>
  );
}
