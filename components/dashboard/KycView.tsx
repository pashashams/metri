"use client";

import { ShieldCheck, ShieldAlert, Clock, ListChecks, AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/Button";
import { Panel } from "@/components/dashboard/widgets";
import { ApiGate } from "@/components/ui/ApiStates";
import { useKycStatus } from "@/hooks/use-profile";
import { KYC_STATE_META, KYC_REQUIRED_FIELDS, type KycState } from "@/lib/api/kyc";

const STATE_ICON: Record<KycState, React.ReactNode> = {
  verified: <ShieldCheck className="h-6 w-6" strokeWidth={1.7} />,
  pending: <Clock className="h-6 w-6" strokeWidth={1.7} />,
  not_started: <ShieldAlert className="h-6 w-6" strokeWidth={1.7} />,
  rejected: <ShieldAlert className="h-6 w-6" strokeWidth={1.7} />,
  needs_update: <AlertTriangle className="h-6 w-6" strokeWidth={1.7} />,
};

export function KycView() {
  const { data, loading, error, errorCode, refetch } = useKycStatus();

  // A missing Investor Profile surfaces as NO_INVESTOR_PROFILE — treat that as
  // "not started" rather than a hard error, so the page still guides the user.
  if (errorCode === "NO_INVESTOR_PROFILE") {
    return <NotStartedCard />;
  }

  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch });
  if (gate) return gate;

  const state: KycState = data!.state;
  const meta = KYC_STATE_META[state];
  const reason = data!.latestVerification?.rejection_reason;

  return (
    <>
      {/* Status header */}
      <div className="flex flex-col items-start gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card sm:flex-row sm:items-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-warm text-foreground">
          {STATE_ICON[state]}
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-extrabold text-foreground">وضعیت احراز هویت</h2>
            <Badge tone={meta.tone}>{meta.label}</Badge>
          </div>
          <p className="mt-1.5 text-[13.5px] leading-7 text-muted">{meta.message}</p>
          {(state === "rejected" || state === "needs_update") && reason && (
            <p className="mt-3 rounded-[var(--radius-sm)] border border-warning-border/60 bg-warning-bg px-3.5 py-2.5 text-[12.5px] leading-6 text-muted">
              توضیح کارشناس: {reason}
            </p>
          )}
        </div>
        {!meta.isVerified && (
          <ButtonLink href="/app/profile" size="md">
            تکمیل اطلاعات
          </ButtonLink>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Required fields */}
        <Panel title="اطلاعات لازم برای احراز هویت" bodyClassName="space-y-3">
          <div className="flex items-center gap-2 text-[12.5px] text-muted">
            <ListChecks className="h-4 w-4 text-gold" strokeWidth={1.8} />
            موارد زیر برای تأیید هویت لازم است:
          </div>
          <ul className="space-y-2.5">
            {KYC_REQUIRED_FIELDS.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[13.5px] leading-6 text-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.8} />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Why it matters */}
        <Panel title="چرا احراز هویت لازم است؟" bodyClassName="space-y-3 text-[13.5px] leading-7 text-muted">
          <p>برای خرید متری و برداشت وجه، احراز هویت شما باید تأیید شده باشد.</p>
          <p>این فرایند برای حفاظت از دارایی شما و رعایت الزامات قانونی انجام می‌شود.</p>
          {!meta.isVerified && (
            <p className="rounded-[var(--radius-sm)] border border-border bg-surface-soft px-3.5 py-2.5 text-[12.5px] text-foreground">
              تا زمان تأیید احراز هویت، امکان خرید متری و برداشت وجه وجود ندارد.
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}

function NotStartedCard() {
  const meta = KYC_STATE_META.not_started;
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-7 text-center shadow-card">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-warm text-foreground">
        <ShieldAlert className="h-6 w-6" strokeWidth={1.7} />
      </span>
      <h2 className="mt-4 text-[17px] font-extrabold text-foreground">{meta.label}</h2>
      <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-7 text-muted">{meta.message}</p>
      <ButtonLink href="/app/profile" size="md" className="mt-6">
        تکمیل اطلاعات هویتی
      </ButtonLink>
    </div>
  );
}
