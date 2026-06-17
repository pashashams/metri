"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  User, Phone, Mail, CreditCard, CalendarDays, Landmark, ShieldCheck,
  Loader2, Check, ArrowLeft, Lock,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/dashboard/widgets";
import { AppStatusBadge, type StatusTone } from "@/components/app/AppStatusBadge";
import { ApiGate } from "@/components/ui/ApiStates";
import { useProfile, updateProfile } from "@/hooks/use-profile";
import { toPersianError } from "@/lib/api/errors";
import { toFa, cn } from "@/lib/utils";
import { normalizeKycState, KYC_STATE_META, type KycStateMeta } from "@/lib/api/kyc";

/** Read-only field — intentionally non-editable (muted surface + lock). */
function ReadField({
  label, value, icon, numeric,
}: { label: string; value: string; icon?: React.ReactNode; numeric?: boolean }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex h-11 items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-muted px-3.5">
        {icon && <span className="shrink-0 text-muted">{icon}</span>}
        <span className={cn("min-w-0 flex-1 truncate text-[13.5px] text-foreground", numeric && "num tnum text-right")}>
          {value || "—"}
        </span>
        <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.7} aria-hidden />
      </div>
    </div>
  );
}

/** Editable field — white surface, focus ring; numeric/ltr keep digits stable. */
function EditField({
  label, value, onChange, icon, placeholder, numeric, ltr,
}: {
  label: string; value: string; onChange: (v: string) => void; icon?: React.ReactNode;
  placeholder?: string; numeric?: boolean; ltr?: boolean;
}) {
  const ltrMode = numeric || ltr;
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex h-11 items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface px-3.5 transition-colors focus-within:border-border-strong focus-within:ring-4 focus-within:ring-foreground/[0.04]">
        {icon && <span className="shrink-0 text-muted">{icon}</span>}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          dir={ltrMode ? "ltr" : undefined}
          inputMode={numeric ? "numeric" : undefined}
          className={cn(
            "w-full min-w-0 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground",
            ltrMode && "text-right",
            numeric && "num tnum",
          )}
        />
      </div>
    </div>
  );
}

export function ProfileView() {
  const { data, loading, error, errorCode, refetch } = useProfile();

  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [bank, setBank] = useState("");
  const [iban, setIban] = useState("");
  const [risk, setRisk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setMobile(data.mobile ?? "");
      setEmail(data.email ?? "");
      setBank(data.bankAccountNumber ?? "");
      setIban(data.iban ?? "");
      setRisk(Boolean(data.riskAcceptance));
    }
  }, [data]);

  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch });
  if (gate) return gate;
  const p = data!;
  const kycState = normalizeKycState(p.kycStatus);
  const kycMeta = KYC_STATE_META[kycState];

  async function save() {
    setSaveErr(null);
    setSaved(false);
    setBusy(true);
    try {
      await updateProfile({
        mobile,
        email,
        bank_account_number: bank,
        iban,
        risk_acceptance: risk ? 1 : 0,
      });
      setSaved(true);
      refetch();
    } catch (err) {
      setSaveErr(toPersianError(err));
    } finally {
      setBusy(false);
    }
  }

  const initials = (p.fullName || "؟").trim().slice(0, 2);
  const kycTone: StatusTone = kycMeta.isVerified ? "verified" : kycBadgeTone(kycMeta);

  return (
    <>
      {/* Identity card */}
      <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card">
        <div className="flex items-center gap-3.5">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface-warm text-[20px] font-extrabold text-foreground">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-extrabold leading-tight text-foreground">{p.fullName || "—"}</h2>
            <p className="mt-1 truncate text-[12.5px] text-muted">
              کد کاربری: <span className="num tnum">{p.name}</span>
            </p>
          </div>
        </div>

        {/* KYC status as a tappable row */}
        <Link
          href="/app/kyc"
          className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface-soft px-3.5 py-3 transition-colors hover:bg-surface-muted"
        >
          <span className="flex min-w-0 items-center gap-2.5 text-[13px] font-medium text-foreground">
            <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-muted" strokeWidth={1.7} />
            جزئیات احراز هویت
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <AppStatusBadge tone={kycTone}>{kycMeta.label}</AppStatusBadge>
            <ArrowLeft className="h-4 w-4 text-muted" strokeWidth={1.8} />
          </span>
        </Link>
      </div>

      {/* Personal information */}
      <Panel title="اطلاعات شخصی" bodyClassName="space-y-4">
        <ReadField label="نام و نام خانوادگی" value={p.fullName} icon={<User className="h-4 w-4" strokeWidth={1.7} />} />
        <ReadField label="کد ملی" value={toFa(p.nationalId ?? "")} numeric icon={<CreditCard className="h-4 w-4" strokeWidth={1.7} />} />
        <ReadField label="تاریخ تولد" value={toFa(p.birthDate ?? "")} numeric icon={<CalendarDays className="h-4 w-4" strokeWidth={1.7} />} />
        <EditField label="شماره موبایل" value={mobile} onChange={setMobile} numeric icon={<Phone className="h-4 w-4" strokeWidth={1.7} />} placeholder="09xxxxxxxxx" />
        <EditField label="ایمیل" value={email} onChange={setEmail} ltr icon={<Mail className="h-4 w-4" strokeWidth={1.7} />} placeholder="email@example.com" />
      </Panel>

      {/* Bank account */}
      <Panel title="حساب بانکی" bodyClassName="space-y-4">
        <EditField label="شماره شبا" value={iban} onChange={setIban} numeric icon={<CreditCard className="h-4 w-4" strokeWidth={1.7} />} placeholder="IRxxxxxxxxxxxxxxxxxxxxxx" />
        <EditField label="شماره حساب بانکی" value={bank} onChange={setBank} numeric icon={<Landmark className="h-4 w-4" strokeWidth={1.7} />} placeholder="شماره حساب" />
      </Panel>

      {/* Risk acceptance */}
      <Panel title="پذیرش ریسک" bodyClassName="">
        <label className="flex items-start gap-3 text-[13px] leading-6 text-foreground">
          <input
            type="checkbox"
            checked={risk}
            onChange={(e) => setRisk(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-foreground"
          />
          <span>ریسک سرمایه‌گذاری در املاک را مطالعه کرده و می‌پذیرم.</span>
        </label>
      </Panel>

      {/* Save */}
      <div className="space-y-3">
        <div className="flex items-start gap-2 text-[12px] leading-5 text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={1.7} />
          <span>تنها موبایل، ایمیل، حساب بانکی، شبا و پذیرش ریسک قابل ویرایش هستند.</span>
        </div>
        {saveErr && <p className="text-[13px] text-danger">{saveErr}</p>}
        {saved && (
          <p className="flex items-center gap-1.5 text-[13px] text-success">
            <Check className="h-4 w-4" strokeWidth={2} /> تغییرات با موفقیت ذخیره شد.
          </p>
        )}
        <Button onClick={save} disabled={busy} className="w-full">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> در حال ذخیره…</> : "ذخیره تغییرات"}
        </Button>
      </div>
    </>
  );
}

/** Map KYC meta tone (non-verified states) to an AppStatusBadge tone. */
function kycBadgeTone(meta: KycStateMeta): StatusTone {
  switch (meta.tone) {
    case "success": return "success";
    case "warning": return "warning";
    case "muted": return "muted";
    default: return "neutral";
  }
}
