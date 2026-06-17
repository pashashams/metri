import Link from "next/link";
import { ShieldCheck, Wallet, Building2, LineChart, FileText, ArrowLeft, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type Accent = "gold" | "pistachio";

interface Step {
  icon: LucideIcon;
  title: string;
  body: string;
  cta: string;
  href: string;
  accent: Accent;
}

/**
 * Pick the single most useful next step for this investor. Order matters:
 * verify identity first (it gates buying/withdrawing), then fund the wallet,
 * then make a first purchase, then manage what they own. This is the app's
 * guide, not an alert — one calm suggestion at a time.
 */
function nextStep({
  kycVerified,
  walletBalance,
  ownedMeters,
  hasReports,
}: {
  kycVerified: boolean;
  walletBalance: number;
  ownedMeters: number;
  hasReports: boolean;
}): Step {
  if (!kycVerified) {
    return {
      icon: ShieldCheck,
      title: "احراز هویت خود را کامل کنید",
      body: "برای خرید متری و برداشت وجه، ابتدا باید هویت شما تأیید شود.",
      cta: "تکمیل احراز هویت",
      href: "/app/kyc",
      accent: "gold",
    };
  }
  if (walletBalance <= 0) {
    return {
      icon: Wallet,
      title: "کیف پول خود را شارژ کنید",
      body: "برای خرید متری در پروژه‌ها، ابتدا موجودی کیف پول را افزایش دهید.",
      cta: "شارژ کیف پول",
      href: "/app/wallet",
      accent: "gold",
    };
  }
  if (ownedMeters <= 0) {
    return {
      icon: Building2,
      title: "اولین سرمایه‌گذاری خود را انجام دهید",
      body: "پروژه‌های فعال را ببینید و با خرید متری، مالک بخشی از یک ملک شوید.",
      cta: "مشاهده پروژه‌ها",
      href: "/app/projects",
      accent: "pistachio",
    };
  }
  if (hasReports) {
    return {
      icon: FileText,
      title: "گزارش‌های جدید پروژه‌ها را ببینید",
      body: "اسناد و گزارش‌های دوره‌ای پروژه‌هایی که در آن‌ها سرمایه‌گذاری کرده‌اید منتشر شده است.",
      cta: "مشاهدهٔ اسناد و گزارش‌ها",
      href: "/app/documents",
      accent: "gold",
    };
  }
  return {
    icon: LineChart,
    title: "دارایی‌های خود را مدیریت کنید",
    body: "ارزش روز، اسناد و وضعیت پروژه‌های خود را در یک نگاه دنبال کنید.",
    cta: "مشاهده دارایی‌ها",
    href: "/app/portfolio",
    accent: "pistachio",
  };
}

const ACCENT: Record<Accent, string> = {
  gold: "border-gold-line bg-gold-soft text-gold",
  pistachio: "border-pistachio-line bg-pistachio-soft text-pistachio",
};

/** Guided next-best-step card — the home screen's calm app assistant. */
export function AppGuidance(props: {
  kycVerified: boolean;
  walletBalance: number;
  ownedMeters: number;
  hasReports?: boolean;
}) {
  const step = nextStep({ ...props, hasReports: Boolean(props.hasReports) });
  const Icon = step.icon;

  return (
    <Link
      href={step.href}
      className="group flex items-center gap-3.5 rounded-[var(--radius-lg)] border border-border bg-surface p-4 shadow-card transition-colors hover:bg-surface-soft"
    >
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full border", ACCENT[step.accent])}>
        <Icon className="h-[20px] w-[20px]" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">قدم بعدی شما</div>
        <h3 className="mt-0.5 truncate text-[14px] font-bold text-foreground">{step.title}</h3>
        <p className="mt-0.5 text-[12px] leading-5 text-muted">{step.body}</p>
        <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-semibold text-foreground transition-colors group-hover:text-gold">
          {step.cta}
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
        </span>
      </div>
    </Link>
  );
}
