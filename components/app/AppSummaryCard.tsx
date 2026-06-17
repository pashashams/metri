import Link from "next/link";
import { Wallet, Ruler, Building2, ArrowLeft, type LucideIcon } from "lucide-react";

import { faNum, toman } from "@/lib/utils";

/** Compact stat tile (short values only — meters, counts). */
function StatTile({ label, value, unit, icon: Icon }: { label: string; value: string; unit?: string; icon: LucideIcon }) {
  return (
    <div className="min-w-0 rounded-[var(--radius-md)] bg-white/[0.06] p-3">
      <div className="flex items-center gap-1.5 text-white/55">
        <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
        <span className="truncate text-[11px]">{label}</span>
      </div>
      <div className="mt-1.5 flex min-w-0 items-baseline gap-1">
        <span className="num tnum truncate text-[15px] font-bold">{value}</span>
        {unit && <span className="shrink-0 text-[10.5px] text-white/50">{unit}</span>}
      </div>
    </div>
  );
}

/**
 * The home hero — a calm, premium portfolio card. Total asset value headlines
 * (amount and unit split so a long number never dominates or overflows); a
 * short contextual label says what the figure means; wallet balance, owned
 * meters and active-project count sit beneath. A thin gold hairline keeps it in
 * the real-estate / ownership register.
 */
export function AppSummaryCard({
  totalAssetValue,
  walletBalance,
  ownedMeters,
  activeProjectCount,
}: {
  totalAssetValue: number;
  walletBalance: number;
  ownedMeters: number;
  activeProjectCount: number;
}) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] bg-foreground text-primary-foreground shadow-card">
      <div className="h-[3px] w-full bg-gold/70" aria-hidden />
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 text-[10.5px] font-semibold uppercase tracking-wide text-white/45">
            نمای کلی دارایی شما
          </span>
          <Link
            href="/app/portfolio"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[12px] font-medium text-white/90 transition-colors hover:bg-white/10"
          >
            دارایی‌ها
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Link>
        </div>

        <span className="mt-3 block text-[12.5px] text-white/60">ارزش کل دارایی‌ها</span>
        <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-1">
          <span className="num tnum text-[26px] font-extrabold leading-none tracking-tight">
            {faNum(totalAssetValue)}
          </span>
          <span className="text-[13px] font-medium text-white/55">تومان</span>
        </div>
        <p className="mt-2 text-[11.5px] leading-5 text-white/45">
          ارزش روز مترهایی که در پروژه‌ها مالک آن هستید.
        </p>

        {/* Wallet gets its own full-width line so a large balance never clips. */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="flex shrink-0 items-center gap-1.5 text-white/55">
            <Wallet className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
            <span className="text-[11.5px]">کیف پول</span>
          </span>
          <span className="num tnum min-w-0 truncate text-left text-[14px] font-bold">{toman(walletBalance)}</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <StatTile label="متر مالکیت" value={faNum(ownedMeters, 2)} unit="متر" icon={Ruler} />
          <StatTile label="پروژه فعال" value={faNum(activeProjectCount)} icon={Building2} />
        </div>
      </div>
    </div>
  );
}
