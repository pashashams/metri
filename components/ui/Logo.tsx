import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Architectural square monogram for «ملک متری».
 * Minimal black building-block mark — stacked windows inside a rounded square.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[10px] bg-primary text-primary-foreground",
        className,
      )}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-1/2 w-1/2"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 20V8.5L12 4l8 4.5V20" />
        <path d="M4 20h16" />
        <path d="M9 20v-5h6v5" />
        <path d="M9 11h.01M15 11h.01" />
      </svg>
    </span>
  );
}

export function Logo({
  className,
  textClassName,
  href = "/",
}: {
  className?: string;
  textClassName?: string;
  href?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-9 w-9" />
      <span className={cn("text-lg font-extrabold tracking-tight text-foreground", textClassName)}>
        ملک متری
      </span>
    </Link>
  );
}
