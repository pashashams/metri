"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock, ShieldCheck, Wallet, RefreshCw, type LucideIcon } from "lucide-react";

import { toman } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { AppPageHeader } from "./AppPageHeader";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 text-[13px]">
      <span className="text-muted">{label}</span>
      <span className="font-bold text-foreground tnum">{value}</span>
    </div>
  );
}

function Reassurance({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={1.8} />
      <span className="text-[12.5px] leading-6 text-muted">{children}</span>
    </li>
  );
}

/**
 * Where "شارژ کیف پول" lands while no real PSP is connected. It is a deliberate
 * placeholder: it explains the gateway is being prepared, shows the requested
 * amount and reference, and never touches the balance. When a gateway is live,
 * initiate_topup returns a paymentUrl and the wallet redirects there instead, so
 * this page is only reached in the not-yet-connected state.
 */
export function AppWalletPayment() {
  const params = useSearchParams();
  const amountRaw = params.get("amount");
  const amount = amountRaw ? Number(amountRaw) : NaN;
  const ref = params.get("ref");

  return (
    <div>
      <AppPageHeader title="انتقال به درگاه پرداخت" backHref="/app/wallet" />

      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
        <div className="h-[3px] w-full bg-gold/70" aria-hidden />
        <div className="p-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-gold">
            <Clock className="h-7 w-7" strokeWidth={1.6} />
          </div>
          <h2 className="mt-4 text-[16px] font-extrabold text-foreground">درگاه پرداخت در حال آماده‌سازی است</h2>
          <p className="mx-auto mt-2 max-w-[300px] text-[12.5px] leading-6 text-muted">
            در نسخهٔ فعلی، اتصال درگاه پرداخت در حال آماده‌سازی است. افزایش موجودی پس از اتصال درگاه و تأیید پرداخت فعال
            می‌شود.
          </p>
        </div>

        {(Number.isFinite(amount) && amount > 0) || ref ? (
          <div className="mx-5 mb-5 divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface-soft">
            {Number.isFinite(amount) && amount > 0 && <InfoRow label="مبلغ درخواستی" value={toman(amount)} />}
            {ref && <InfoRow label="کد پیگیری" value={ref} />}
          </div>
        ) : null}
      </div>

      <ul className="mt-4 space-y-3 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card">
        <Reassurance icon={Wallet}>موجودی کیف پول شما تغییری نکرده است.</Reassurance>
        <Reassurance icon={ShieldCheck}>افزایش موجودی فقط پس از تأیید پرداخت انجام می‌شود.</Reassurance>
      </ul>

      <div className="mt-5 flex flex-col gap-2.5">
        <ButtonLink href="/app/wallet" size="md" className="w-full">
          بازگشت به کیف پول
        </ButtonLink>
        <ButtonLink href="/app/wallet?topup=1" variant="outline" size="md" className="w-full">
          <RefreshCw className="h-4 w-4" strokeWidth={1.8} /> تلاش مجدد
        </ButtonLink>
      </div>
    </div>
  );
}
