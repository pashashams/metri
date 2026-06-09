import { ShieldCheck, Lock } from "lucide-react";
import { DashPageHeader } from "@/components/dashboard/widgets";
import { DocumentsView } from "@/components/dashboard/DocsReportsView";

export const metadata = { title: "اسناد | ملک متری" };

export default function DocumentsPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <DashPageHeader title="اسناد و مدارک" subtitle="اسناد رسمی مالکیت، قراردادها، مجوزها و رسیدهای پروژه‌های شما در محیطی امن." />

      {/* Security banner (static) */}
      <div className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-border bg-surface-soft p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-primary-foreground">
          <ShieldCheck className="h-5 w-5" strokeWidth={1.7} />
        </span>
        <div>
          <h3 className="text-[14.5px] font-bold text-foreground">اسناد شما محافظت می‌شوند</h3>
          <p className="mt-0.5 text-[12.5px] text-muted">تنها اسناد پروژه‌هایی که در آن‌ها مالکیت دارید برای شما نمایش داده می‌شود.</p>
        </div>
      </div>

      {/* Real per-user documents */}
      <DocumentsView />

      <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-muted">
        <Lock className="h-3.5 w-3.5" strokeWidth={1.7} /> دسترسی به این اسناد تنها از طریق حساب کاربری شما امکان‌پذیر است.
      </p>
    </div>
  );
}
