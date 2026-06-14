import {
  Home,
  Building2,
  Wallet,
  Layers,
  User,
  ClipboardList,
  FileText,
  ShieldCheck,
  Repeat,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Extra path prefixes that should also highlight this item as active. */
  activePaths?: string[];
}

/** The five primary tabs — shown in the mobile bottom nav and the desktop sidebar. */
export const PRIMARY_NAV: NavItem[] = [
  { label: "خانه", href: "/app/home", icon: Home },
  { label: "پروژه‌ها", href: "/app/projects", icon: Building2, activePaths: ["/app/invest"] },
  { label: "کیف پول", href: "/app/wallet", icon: Wallet },
  { label: "دارایی‌ها", href: "/app/portfolio", icon: Layers },
  { label: "پروفایل", href: "/app/profile", icon: User },
];

/** Secondary sections — linked from the sidebar, home and profile (not the bottom nav). */
export const SECONDARY_NAV: NavItem[] = [
  { label: "سفارش‌ها", href: "/app/orders", icon: ClipboardList },
  { label: "اسناد", href: "/app/documents", icon: FileText },
  { label: "احراز هویت", href: "/app/kyc", icon: ShieldCheck },
  { label: "درخواست فروش", href: "/app/sell-requests", icon: Repeat },
  { label: "پشتیبانی", href: "/app/support", icon: LifeBuoy },
];

/** Whether a nav item matches the current pathname (exact, nested, or aliased). */
export function isNavActive(item: NavItem, pathname: string): boolean {
  if (pathname === item.href) return true;
  if (pathname.startsWith(item.href + "/")) return true;
  return (item.activePaths ?? []).some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}
