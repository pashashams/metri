"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Wallet,
  PieChart,
  FileText,
  FileCheck2,
  Repeat,
  Settings,
  ShieldCheck,
  ClipboardList,
  LifeBuoy,
  Gift,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  User,
  LogOut,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn, toman } from "@/lib/utils";
import { useAuth, logout } from "@/hooks/use-auth";
import { useWalletSummary } from "@/hooks/use-wallet";

const MENU = [
  { label: "داشبورد", href: "/app/dashboard", icon: LayoutDashboard },
  { label: "پروژه‌ها", href: "/projects", icon: Building2 },
  { label: "دارایی‌ها", href: "/app/portfolio", icon: PieChart },
  { label: "سفارش‌ها", href: "/app/orders", icon: ClipboardList },
  { label: "کیف پول", href: "/app/wallet", icon: Wallet },
  { label: "گزارش‌ها", href: "/app/reports", icon: FileText },
  { label: "اسناد", href: "/app/documents", icon: FileCheck2 },
  { label: "درخواست‌های فروش", href: "/app/sell-requests", icon: Repeat },
  { label: "احراز هویت", href: "/app/kyc", icon: ShieldCheck },
  { label: "تنظیمات", href: "/app/settings", icon: Settings },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 px-4">
        {MENU.map((item) => {
          const active = pathname === item.href || (item.href !== "/app/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] transition-colors",
                active
                  ? "bg-surface-soft font-semibold text-foreground"
                  : "text-muted hover:bg-surface-muted hover:text-foreground",
              )}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 p-4">
        <div className="rounded-[var(--radius-md)] border border-border bg-surface-soft p-4">
          <div className="flex items-center gap-2 text-foreground">
            <LifeBuoy className="h-4 w-4" strokeWidth={1.7} />
            <span className="text-[13.5px] font-bold">پشتیبانی</span>
          </div>
          <p className="mt-1.5 text-[12px] leading-5 text-muted">درخواست خود را ثبت کنید</p>
          <Link href="/contact" className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-primary px-3 py-2 text-[12.5px] font-medium text-primary-foreground hover:bg-foreground/90">
            ثبت درخواست
          </Link>
        </div>
        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-foreground">
            <Gift className="h-4 w-4" strokeWidth={1.7} />
            <span className="text-[13.5px] font-bold">دعوت از دوستان</span>
          </div>
          <p className="mt-1.5 text-[12px] leading-5 text-muted">با دعوت دوستان، اعتبار بگیرید</p>
        </div>
      </div>
    </div>
  );
}

function Topbar({ onMenu }: { onMenu: () => void }) {
  const router = useRouter();
  const { data: auth } = useAuth();
  const wallet = useWalletSummary();
  const [menuOpen, setMenuOpen] = useState(false);

  const fullName = auth?.fullName || "حساب کاربری";
  const initials = (fullName || "؟").trim().slice(0, 2);
  const balance = wallet.data?.balance;

  async function onLogout() {
    setMenuOpen(false);
    await logout();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onMenu}
          aria-label="منو"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden max-w-md flex-1 sm:block">
          <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
          <input
            className="input h-11 rounded-full pr-10 bg-surface-muted"
            placeholder="جستجو در پروژه‌ها، گزارش‌ها و ..."
          />
        </div>

        <div className="mr-auto flex items-center gap-2 sm:gap-3">
          <Link href="/app/reports" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground hover:bg-surface-soft" aria-label="اعلان‌ها">
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.7} />
          </Link>

          <Link href="/app/wallet" className="hidden items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 hover:bg-surface-soft sm:flex">
            <Wallet className="h-4 w-4 text-muted" strokeWidth={1.7} />
            <div className="leading-tight">
              <div className="text-[10px] text-muted">کیف پول</div>
              <div className="text-[12.5px] font-bold text-foreground tnum">
                {balance !== undefined ? toman(balance) : "—"}
              </div>
            </div>
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-3 pr-1.5 hover:bg-surface-soft"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-warm text-[12px] font-bold text-foreground">{initials}</span>
              <span className="hidden max-w-[120px] truncate text-[13px] font-semibold text-foreground sm:block">{fullName}</span>
              <ChevronDown className="h-4 w-4 text-muted" strokeWidth={1.7} />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-48 overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface py-1.5 shadow-card">
                  <Link href="/app/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-foreground hover:bg-surface-soft">
                    <User className="h-4 w-4 text-muted" strokeWidth={1.7} /> پروفایل کاربری
                  </Link>
                  <Link href="/app/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-foreground hover:bg-surface-soft">
                    <Settings className="h-4 w-4 text-muted" strokeWidth={1.7} /> تنظیمات
                  </Link>
                  <button onClick={onLogout} className="flex w-full items-center gap-2.5 border-t border-border px-4 py-2.5 text-right text-[13.5px] text-danger hover:bg-surface-soft">
                    <LogOut className="h-4 w-4" strokeWidth={1.7} /> خروج از حساب
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar (right) */}
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-[264px] border-l border-border bg-surface lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          className={cn("absolute inset-0 bg-foreground/40 transition-opacity", open ? "opacity-100" : "opacity-0")}
          onClick={() => setOpen(false)}
        />
        <aside
          className={cn(
            "absolute inset-y-0 right-0 w-[280px] border-l border-border bg-surface transition-transform duration-300",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <button
            onClick={() => setOpen(false)}
            aria-label="بستن"
            className="absolute left-3 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </aside>
      </div>

      <div className="lg:pr-[264px]">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
