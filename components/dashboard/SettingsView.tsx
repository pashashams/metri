"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, BadgeCheck, Loader2, Check } from "lucide-react";

import { Badge } from "@/components/ui/primitives";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { Panel } from "@/components/dashboard/widgets";
import { ApiGate } from "@/components/ui/ApiStates";
import { useProfile, updateProfile } from "@/hooks/use-profile";
import { toPersianError } from "@/lib/api/errors";
import { normalizeKycState, KYC_STATE_META } from "@/lib/api/kyc";

function Row({ title, desc, control }: { title: string; desc: string; control: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <div className="text-[13.5px] font-medium text-foreground">{title}</div>
        <div className="mt-0.5 text-[12px] text-muted">{desc}</div>
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  );
}

const SOON = <Badge tone="muted">به‌زودی</Badge>;

export function SettingsView() {
  const { data, loading, error, errorCode, refetch } = useProfile();
  const [risk, setRisk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);

  useEffect(() => {
    if (data) setRisk(Boolean(data.riskAcceptance));
  }, [data]);

  const gate = ApiGate({ loading, error, errorCode, onRetry: refetch });
  if (gate) return gate;
  const p = data!;

  async function saveRisk(next: boolean) {
    setRisk(next);
    setSaved(false);
    setSaveErr(null);
    setBusy(true);
    try {
      await updateProfile({ risk_acceptance: next ? 1 : 0 });
      setSaved(true);
      refetch();
    } catch (err) {
      setSaveErr(toPersianError(err));
      setRisk(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Account info (real, read-only — edit on /profile) */}
      <Panel title="اطلاعات حساب" bodyClassName="divide-y divide-border py-0">
        <Row title="نام و نام خانوادگی" desc={p.fullName} control={<User className="h-4 w-4 text-muted" strokeWidth={1.7} />} />
        <Row title="ایمیل" desc={p.email || "—"} control={<Mail className="h-4 w-4 text-muted" strokeWidth={1.7} />} />
        <Row title="شماره موبایل" desc={p.mobile || "—"} control={<Phone className="h-4 w-4 text-muted" strokeWidth={1.7} />} />
        <Row
          title="احراز هویت (KYC)"
          desc="وضعیت بررسی مدارک هویتی شما"
          control={(() => {
            const meta = KYC_STATE_META[normalizeKycState(p.kycStatus)];
            return meta.isVerified ? (
              <Badge tone="success"><BadgeCheck className="h-3 w-3" strokeWidth={2.5} /> {meta.label}</Badge>
            ) : (
              <Badge tone={meta.tone}>{meta.label}</Badge>
            );
          })()}
        />
        <Row title="مشاهدهٔ احراز هویت" desc="وضعیت و اطلاعات لازم برای تأیید" control={<ButtonLink href="/app/kyc" variant="outline" size="sm">احراز هویت</ButtonLink>} />
        <Row title="ویرایش اطلاعات" desc="نام، ایمیل، موبایل و حساب بانکی" control={<ButtonLink href="/app/profile" variant="outline" size="sm">ویرایش پروفایل</ButtonLink>} />
      </Panel>

      {/* Real preference: risk acceptance */}
      <Panel title="ترجیحات سرمایه‌گذاری" bodyClassName="divide-y divide-border py-0">
        <Row
          title="پذیرش ریسک سرمایه‌گذاری"
          desc="تأیید آگاهی از ریسک‌های سرمایه‌گذاری در املاک"
          control={
            <div className="flex items-center gap-2">
              {busy && <Loader2 className="h-4 w-4 animate-spin text-muted" />}
              {saved && <Check className="h-4 w-4 text-success" strokeWidth={2} />}
              <Toggle checked={risk} onChange={saveRisk} disabled={busy} label="پذیرش ریسک" />
            </div>
          }
        />
        {saveErr && <p className="pb-3 text-[12.5px] text-danger">{saveErr}</p>}
      </Panel>

      {/* Display preferences (informational) */}
      <Panel title="ترجیحات نمایش" bodyClassName="divide-y divide-border py-0">
        <Row title="زبان" desc="زبان پیش‌فرض پنل کاربری" control={<span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-muted px-3.5 py-1.5 text-[13px] text-foreground">فارسی</span>} />
        <Row title="واحد پول" desc="واحد نمایش مبالغ" control={<span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-muted px-3.5 py-1.5 text-[13px] text-foreground">تومان</span>} />
      </Panel>

      {/* Not yet implemented — clearly labeled, no fake editable state */}
      <Panel title="اعلان‌ها و امنیت" bodyClassName="divide-y divide-border py-0">
        <Row title="اعلان واریز اجاره" desc="اطلاع هنگام واریز درآمد اجاره" control={SOON} />
        <Row title="احراز هویت دو مرحله‌ای" desc="افزایش امنیت ورود با کد پیامکی" control={SOON} />
        <Row title="تغییر رمز عبور" desc="مدیریت رمز عبور حساب" control={SOON} />
      </Panel>
    </>
  );
}
