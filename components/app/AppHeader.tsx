"use client";

import Link from "next/link";
import { Wallet } from "lucide-react";

import { Logo } from "@/components/ui/Logo";
import { toman } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useWalletSummary } from "@/hooks/use-wallet";

/**
 * Slim app header. The logo shows on mobile (the sidebar carries it on desktop);
 * the wallet balance and account avatar sit on the trailing edge everywhere.
 * Deliberately light — no public marketing nav, no big search bar.
 */
export function AppHeader() {
  const { data: auth } = useAuth();
  const wallet = useWalletSummary();

  const fullName = auth?.fullName || "حساب کاربری";
  const initials = (fullName || "؟").trim().slice(0, 2);
  const balance = wallet.data?.balance;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <Link href="/app/home" className="lg:hidden" aria-label="متری">
          <Logo />
        </Link>

        <div className="mr-auto flex items-center gap-2 sm:gap-2.5">
          <Link
            href="/app/wallet"
            className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 transition-colors hover:bg-surface-soft"
            aria-label="کیف پول"
          >
            <Wallet className="h-4 w-4 text-muted" strokeWidth={1.7} />
            <span className="text-[12.5px] font-bold text-foreground tnum">
              {balance !== undefined ? toman(balance) : "—"}
            </span>
          </Link>

          <Link
            href="/app/profile"
            aria-label="پروفایل"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-warm text-[12px] font-bold text-foreground transition-colors hover:bg-gold-soft"
          >
            {initials}
          </Link>
        </div>
      </div>
    </header>
  );
}
