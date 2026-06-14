import { ShieldCheck, Lock } from "lucide-react";
import { AppPageHeader } from "@/components/app/AppPageHeader";
import { DocumentsView, ReportsView } from "@/components/dashboard/DocsReportsView";

export const metadata = { title: "اسناد و گزارش‌ها | متری" };

export default function DocumentsPage() {
  return (
    <div>
      <AppPageHeader
        title="اسناد و گزارش‌ها"
        subtitle="اسناد رسمی مالکیت، قراردادها و گزارش‌های پروژه‌های شما، در محیطی امن."
      />

      <div className="space-y-5">
        {/* Security note */}
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface-soft p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-primary-foreground">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <p className="text-[12.5px] leading-6 text-muted">
            تنها اسناد و گزارش‌های پروژه‌هایی که در آن‌ها مالکیت دارید برای شما نمایش داده می‌شود.
          </p>
        </div>

        {/* Per-user documents */}
        <DocumentsView />

        {/* Reports archive (consolidated here from the old /app/reports) */}
        <section>
          <h2 className="mb-3 text-[15px] font-bold text-foreground">گزارش‌های پروژه‌ها</h2>
          <ReportsView />
        </section>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-muted">
          <Lock className="h-3.5 w-3.5" strokeWidth={1.7} /> دسترسی به این اسناد تنها از طریق حساب کاربری شما امکان‌پذیر است.
        </p>
      </div>
    </div>
  );
}
