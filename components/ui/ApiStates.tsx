"use client";

import { Inbox, LogIn } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { UI_ERRORS } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

/** Generic skeleton block for loading states. */
export function LoadingState({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-4", className)} aria-busy="true" aria-live="polite">
      <span className="sr-only">{UI_ERRORS.LOADING}</span>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full" />
      ))}
    </div>
  );
}

/** Error state with a Persian message and a retry control. */
export function ApiErrorState({
  message,
  onRetry,
  className,
}: {
  message?: string | null;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <ErrorState
      className={className}
      description={message || UI_ERRORS.GENERIC}
      action={
        onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            {UI_ERRORS.RETRY}
          </Button>
        ) : undefined
      }
    />
  );
}

/** Empty placeholder. */
export function EmptyState({
  message = UI_ERRORS.EMPTY,
  className,
}: {
  message?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border bg-surface-warm/40 px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-surface text-muted">
        <Inbox className="h-6 w-6" strokeWidth={1.7} />
      </div>
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}

/** Shown when a guest hits an auth-required view. */
export function AuthRequiredState({ className }: { className?: string }) {
  return (
    <ErrorState
      className={className}
      icon={<LogIn className="h-6 w-6" strokeWidth={1.7} />}
      title="ورود لازم است"
      description={UI_ERRORS.AUTH_REQUIRED}
      action={
        <ButtonLink href="/auth/login" variant="primary" size="sm">
          ورود به حساب
        </ButtonLink>
      }
    />
  );
}

/**
 * Convenience gate: render loading / auth / error / empty, or the children.
 * Returns `null` only when content should render (caller renders children).
 */
export function ApiGate({
  loading,
  error,
  errorCode,
  isEmpty,
  onRetry,
  loadingRows,
}: {
  loading: boolean;
  error: string | null;
  errorCode?: string | null;
  isEmpty?: boolean;
  onRetry?: () => void;
  loadingRows?: number;
}): React.ReactNode | null {
  if (loading) return <LoadingState rows={loadingRows} />;
  if (error) {
    if (errorCode === "NOT_AUTHENTICATED") return <AuthRequiredState />;
    return <ApiErrorState message={error} onRetry={onRetry} />;
  }
  if (isEmpty) return <EmptyState />;
  return null;
}
