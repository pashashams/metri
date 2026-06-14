"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, Globe, Coins, Loader2 } from "lucide-react";

import { logout } from "@/hooks/use-auth";
import { SECONDARY_NAV } from "./nav";

/**
 * App-native profile footer: the secondary-section shortcuts (consolidated from
 * the old sidebar), folded display preferences (from the old /app/settings), and
 * logout. Identity/bank/risk editing stays in ProfileView above.
 */
export function AppProfileExtras() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onLogout() {
    setBusy(true);
    await logout();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {/* Shortcuts */}
      <section>
        <h2 className="mb-3 text-[15px] font-bold text-foreground">میان‌برها</h2>
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
          <ul className="divide-y divide-border">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-soft"
                  >
                    <span className="flex items-center gap-2.5 text-[13.5px] text-foreground">
                      <Icon className="h-[18px] w-[18px] text-muted" strokeWidth={1.7} />
                      {item.label}
                    </span>
                    <ArrowLeft className="h-4 w-4 text-muted" strokeWidth={1.8} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Display preferences (informational) */}
      <section>
        <h2 className="mb-3 text-[15px] font-bold text-foreground">ترجیحات نمایش</h2>
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card">
          <div className="flex items-center justify-between px-4 py-3.5">
            <span className="flex items-center gap-2.5 text-[13.5px] text-foreground">
              <Globe className="h-[18px] w-[18px] text-muted" strokeWidth={1.7} /> زبان
            </span>
            <span className="rounded-full border border-border bg-surface-muted px-3 py-1 text-[12.5px] text-foreground">فارسی</span>
          </div>
          <div className="flex items-center justify-between border-t border-border px-4 py-3.5">
            <span className="flex items-center gap-2.5 text-[13.5px] text-foreground">
              <Coins className="h-[18px] w-[18px] text-muted" strokeWidth={1.7} /> واحد پول
            </span>
            <span className="rounded-full border border-border bg-surface-muted px-3 py-1 text-[12.5px] text-foreground">تومان</span>
          </div>
        </div>
      </section>

      {/* Logout */}
      <button
        onClick={onLogout}
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-danger/30 bg-surface px-5 py-3 text-[13.5px] font-semibold text-danger transition-colors hover:bg-danger/[0.04] disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" strokeWidth={1.8} />}
        خروج از حساب
      </button>
    </div>
  );
}
