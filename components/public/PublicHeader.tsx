"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogIn, LayoutDashboard, LogOut } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useAuth, logout } from "@/hooks/use-auth";

const NAV = [
  { label: "خانه", href: "/" },
  { label: "پروژه‌ها", href: "/projects" },
  { label: "سرمایه‌گذاری", href: "/app/dashboard" },
  { label: "چگونه کار می‌کند", href: "/how-it-works" },
  { label: "مجله", href: "/magazine" },
  { label: "پرسش‌های متداول", href: "/faq" },
  { label: "تماس با ما", href: "/contact" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: auth } = useAuth();
  const authed = Boolean(auth?.isAuthenticated);

  async function onLogout() {
    setOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  }

  // Anchor links (e.g. "/#how") are in-page jumps, not routes, so they never
  // count as the active page — this prevents several items lighting up at once.
  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-full px-3.5 py-2 text-[14px] text-muted transition-colors hover:text-foreground",
                isActive(item.href) && "font-semibold text-foreground",
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute inset-x-3.5 -bottom-[1px] h-[2px] rounded-full bg-gold" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {authed ? (
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink href="/app/dashboard" variant="outline" size="sm">
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.8} />
                داشبورد
              </ButtonLink>
              <button
                type="button"
                onClick={onLogout}
                className="btn-ghost btn-sm"
                aria-label="خروج از حساب"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.8} />
                خروج
              </button>
            </div>
          ) : (
            <ButtonLink href="/auth/login" variant="outline" size="sm" className="hidden sm:inline-flex">
              <LogIn className="h-4 w-4" strokeWidth={1.8} />
              ورود / ثبت‌نام
            </ButtonLink>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="منو"
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "overflow-hidden border-t border-border bg-background transition-[max-height] duration-300 lg:hidden",
          open ? "max-h-[520px]" : "max-h-0 border-t-0",
        )}
      >
        <nav className="container-x flex flex-col gap-1 py-4">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-[var(--radius-sm)] px-4 py-3 text-[15px] text-muted transition-colors hover:bg-surface-soft hover:text-foreground",
                isActive(item.href) && "bg-surface-soft font-semibold text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
          {authed ? (
            <div className="mt-3 flex flex-col gap-2">
              <ButtonLink href="/app/dashboard" variant="primary" size="md" className="w-full" onClick={() => setOpen(false)}>
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.8} /> داشبورد
              </ButtonLink>
              <button type="button" onClick={onLogout} className="btn-outline btn-md w-full">
                <LogOut className="h-4 w-4" strokeWidth={1.8} /> خروج از حساب
              </button>
            </div>
          ) : (
            <ButtonLink href="/auth/login" variant="primary" size="md" className="mt-3 w-full" onClick={() => setOpen(false)}>
              ورود / ثبت‌نام
            </ButtonLink>
          )}
        </nav>
      </div>
    </header>
  );
}
