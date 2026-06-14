"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User, Phone, Mail, CreditCard, CalendarDays, BadgeCheck, ShieldCheck, Loader2, Check, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/primitives";
import { Panel } from "@/components/dashboard/widgets";
import { ApiGate } from "@/components/ui/ApiStates";
import { useProfile, updateProfile } from "@/hooks/use-profile";
import { toPersianError } from "@/lib/api/errors";
import { toFa } from "@/lib/utils";
import { normalizeKycState, KYC_STATE_META } from "@/lib/api/kyc";

function ReadField({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex h-11 items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface-muted px-3.5 text-[13.5px] text-foreground">
        {icon && <span className="text-muted">{icon}</span>}
        <span className="tnum">{value || "—"}</span>
      </div>
    </div>
  );
}

function EditField({
  label, value, onChange, icon, placeholder,
}: { label: string; value: string; onChange: (v: string) => void; icon?: React.ReactNode; placeholder?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex h-11 items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface px-3.5 text-[13.5px] text-foreground focus-within:border-border-strong">
        {icon && <span className="text-muted">{icon}</span>}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent tnum outline-none placeholder:text-muted"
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

  return (
    <>
      {/* Identity header */}
      <div className="flex flex-col items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card sm:flex-row sm:items-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-warm text-[22px] font-extrabold text-foreground">
          {initials}
        </span>
        <div className="flex-1 text-center sm:text-right">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <h2 className="text-[18px] font-extrabold text-foreground">{p.fullName}</h2>
            {kycMeta.isVerified && (
              <Badge tone="success"><BadgeCheck className="h-3 w-3" strokeWidth={2.5} /> احراز هویت شده</Badge>
            )}
          </div>
          <p className="mt-1 text-[13px] text-muted tnum">کد کاربری: {p.name}</p>
        </div>
        <div className="flex flex-col items-center gap-2 sm:items-end">
          <Badge tone={kycMeta.tone}>وضعیت احراز هویت: {kycMeta.label}</Badge>
          <Link href="/app/kyc" className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-foreground hover:text-gold">
            جزئیات احراز هویت <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="اطلاعات شخصی" bodyClassName="grid gap-4 sm:grid-cols-2">
          <ReadField label="نام و نام خانوادگی" value={p.fullName} icon={<User className="h-4 w-4" strokeWidth={1.7} />} />
          <ReadField label="کد ملی" value={toFa(p.nationalId ?? "")} icon={<CreditCard className="h-4 w-4" strokeWidth={1.7} />} />
          <ReadField label="تاریخ تولد" value={toFa(p.birthDate ?? "")} icon={<CalendarDays className="h-4 w-4" strokeWidth={1.7} />} />
          <EditField label="شماره موبایل" value={mobile} onChange={setMobile} icon={<Phone className="h-4 w-4" strokeWidth={1.7} />} placeholder="09xxxxxxxxx" />
          <EditField label="ایمیل" value={email} onChange={setEmail} icon={<Mail className="h-4 w-4" strokeWidth={1.7} />} placeholder="email@example.com" />
        </Panel>

        <Panel title="حساب بانکی" bodyClassName="space-y-4">
          <EditField label="شماره شبا" value={iban} onChange={setIban} icon={<CreditCard className="h-4 w-4" strokeWidth={1.7} />} placeholder="IR..." />
          <EditField label="شماره حساب بانکی" value={bank} onChange={setBank} />
        </Panel>

        <Panel title="پذیرش ریسک" bodyClassName="space-y-3">
          <label className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-border bg-surface-muted p-4 text-[13.5px] leading-6 text-foreground">
            <input type="checkbox" checked={risk} onChange={(e) => setRisk(e.target.checked)} className="mt-1 h-4 w-4 rounded border-border-strong accent-foreground" />
            <span>ریسک سرمایه‌گذاری در املاک را مطالعه کرده و می‌پذیرم.</span>
          </label>
        </Panel>

        <Panel title="ذخیره تغییرات" bodyClassName="space-y-3">
          <div className="flex items-center gap-2 text-[12.5px] text-muted">
            <ShieldCheck className="h-4 w-4 text-success" strokeWidth={1.7} />
            تنها فیلدهای مجاز (موبایل، ایمیل، حساب بانکی، شبا، پذیرش ریسک) قابل ویرایش هستند.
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
        </Panel>
      </div>
    </>
  );
}
