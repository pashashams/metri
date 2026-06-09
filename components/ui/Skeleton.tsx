import { cn } from "@/lib/utils";

/** Loading placeholder block. Compose several for richer loading states. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-[var(--radius-sm)] bg-surface-warm", className)}
    />
  );
}
