"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LifeBuoy } from "lucide-react";

import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { PRIMARY_NAV, SECONDARY_NAV, isNavActive, type NavItem } from "./nav";

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isNavActive(item, pathname);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[13.5px] transition-colors",
        active
          ? "bg-surface-soft font-semibold text-foreground"
          : "text-muted hover:bg-surface-soft hover:text-foreground",
      )}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2 : 1.7} />
      {item.label}
    </Link>
  );
}

/**
 * Desktop-only compact app navigation rail (RTL → fixed on the right). Mirrors
 * the mobile bottom nav's primary tabs and adds the secondary sections.
 */
export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 right-0 z-40 hidden w-[248px] flex-col border-l border-border bg-surface lg:flex">
      <div className="px-6 py-6">
        <Link href="/app/home" aria-label="متری">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4" aria-label="ناوبری برنامه">
        {PRIMARY_NAV.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}

        <div className="my-3 px-3.5">
          <div className="h-px w-full bg-border" />
        </div>
        <p className="px-3.5 pb-1 text-[11px] font-medium text-muted-foreground">بخش‌های دیگر</p>

        {SECONDARY_NAV.map((item) => (
          <NavLink key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>

      <div className="p-4">
        <div className="rounded-[var(--radius-md)] border border-border bg-surface-soft p-4">
          <div className="flex items-center gap-2 text-foreground">
            <LifeBuoy className="h-4 w-4" strokeWidth={1.7} />
            <span className="text-[13px] font-bold">پشتیبانی متری</span>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-5 text-muted">سوال یا مشکلی دارید؟</p>
          <Link
            href="/app/support"
            className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-primary px-3 py-2 text-[12.5px] font-medium text-primary-foreground transition-colors hover:bg-foreground/90"
          >
            دریافت کمک
          </Link>
        </div>
      </div>
    </aside>
  );
}
