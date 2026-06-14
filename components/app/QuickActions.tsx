import Link from "next/link";
import { Plus, ArrowDownToLine, Repeat, FileText, Building2, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface Action {
  label: string;
  href: string;
  icon: LucideIcon;
  /** The lead action gets a restrained gold treatment. */
  primary?: boolean;
}

const ACTIONS: Action[] = [
  { label: "خرید متری", href: "/app/projects", icon: Building2, primary: true },
  { label: "شارژ کیف پول", href: "/app/wallet", icon: Plus },
  { label: "برداشت وجه", href: "/app/wallet", icon: ArrowDownToLine },
  { label: "درخواست فروش", href: "/app/sell-requests", icon: Repeat },
  { label: "اسناد من", href: "/app/documents", icon: FileText },
];

/** Compact action grid on the app home — the few things investors do most. */
export function QuickActions() {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
      {ACTIONS.map((a) => {
        const Icon = a.icon;
        return (
          <Link
            key={a.label}
            href={a.href}
            className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-border bg-surface p-3 text-center shadow-card transition-colors hover:bg-surface-soft"
          >
            <span
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full",
                a.primary
                  ? "border border-gold-line bg-gold-soft text-gold"
                  : "bg-surface-soft text-foreground",
              )}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </span>
            <span className="text-[11.5px] font-medium leading-4 text-foreground">{a.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
