import Link from "next/link";
import { Wallet, Ruler, Building2, ArrowLeft } from "lucide-react";

import { toman, faNum } from "@/lib/utils";

/**
 * The home hero — a dark portfolio summary card. Total asset value headlines;
 * wallet balance, owned meters and active-project count sit beneath. A thin
 * gold hairline keeps it in the real-estate/ownership register.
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
  const stats = [
    { label: "کیف پول", value: toman(walletBalance), icon: Wallet },
    { label: "متر مالکیت", value: `${faNum(ownedMeters, 2)} متر`, icon: Ruler },
    { label: "پروژه فعال", value: faNum(activeProjectCount), icon: Building2 },
  ];

  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] bg-foreground text-primary-foreground shadow-card">
      <div className="h-[3px] w-full bg-gold/70" aria-hidden />
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[12.5px] text-white/60">ارزش کل دارایی‌ها</div>
            <div className="mt-2 text-[30px] font-extrabold leading-none tracking-tight tnum sm:text-[34px]">
              {toman(totalAssetValue)}
            </div>
          </div>
          <Link
            href="/app/portfolio"
            className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[12px] font-medium text-white/90 transition-colors hover:bg-white/10"
          >
            دارایی‌ها
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-[var(--radius-md)] bg-white/[0.06] p-3.5">
                <div className="flex items-center gap-1.5 text-white/55">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.7} />
                  <span className="text-[11px]">{s.label}</span>
                </div>
                <div className="mt-1.5 text-[14px] font-bold tnum">{s.value}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
