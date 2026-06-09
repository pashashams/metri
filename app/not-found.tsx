import Link from "next/link";
import { Home, Search } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = {
  title: "صفحه یافت نشد | ملک متری",
  robots: { index: false, follow: false },
};

/** Custom 404 — branded, RTL, with clear paths back. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <div className="text-[88px] font-extrabold leading-none tracking-tight text-foreground tnum">
        ۴۰۴
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-foreground">صفحه مورد نظر یافت نشد</h1>
      <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
        ممکن است نشانی را اشتباه وارد کرده باشید یا این صفحه حذف شده باشد. می‌توانید از مسیرهای زیر ادامه دهید.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <ButtonLink href="/" size="lg">
          <Home className="h-4 w-4" strokeWidth={1.8} /> بازگشت به خانه
        </ButtonLink>
        <ButtonLink href="/projects" variant="outline" size="lg">
          <Search className="h-4 w-4" strokeWidth={1.8} /> مشاهده پروژه‌ها
        </ButtonLink>
      </div>
      <Link href="/contact" className="mt-6 text-[13px] text-muted hover:text-foreground">
        نیاز به کمک دارید؟ با ما تماس بگیرید
      </Link>
    </main>
  );
}
