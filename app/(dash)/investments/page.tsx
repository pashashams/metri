import { DashPageHeader } from "@/components/dashboard/widgets";
import { InvestmentsView } from "@/components/dashboard/InvestmentsView";

export const metadata = { title: "سرمایه‌گذاری‌ها | ملک متری" };

export default function InvestmentsPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <DashPageHeader title="سرمایه‌گذاری‌های من" subtitle="نمای کامل دارایی‌ها، متر تحت مالکیت و بازده سرمایه‌گذاری‌های شما." />
      <InvestmentsView />
    </div>
  );
}
