import { ClipboardList } from "lucide-react";
import { AppPageHeader } from "@/components/app/AppPageHeader";
import { AppEmptyState } from "@/components/app/AppEmptyState";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "سفارش‌ها | متری" };

/**
 * Investment-order history. The backend has no per-user order-list endpoint
 * yet (see docs/admin-operations.md), so this is a graceful, honest empty
 * state rather than a fabricated list. Confirmed orders appear as holdings in
 * «دارایی‌ها».
 */
export default function OrdersPage() {
  return (
    <div>
      <AppPageHeader title="سفارش‌ها" subtitle="تاریخچهٔ سفارش‌های سرمایه‌گذاری شما." />
      <AppEmptyState
        icon={<ClipboardList className="h-6 w-6" strokeWidth={1.7} />}
        title="سفارشی برای نمایش نیست"
        description="پس از ثبت سفارش خرید متری، سوابق آن اینجا نمایش داده می‌شود. دارایی‌های نهایی‌شدهٔ شما در «دارایی‌ها» قابل مشاهده است."
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/app/projects" size="sm">مشاهدهٔ پروژه‌ها</ButtonLink>
            <ButtonLink href="/app/portfolio" variant="outline" size="sm">دارایی‌های من</ButtonLink>
          </div>
        }
      />
    </div>
  );
}
