import { DashPageHeader } from "@/components/dashboard/widgets";
import { ReportsView } from "@/components/dashboard/DocsReportsView";

export const metadata = { title: "گزارش‌ها | ملک متری" };

export default function ReportsPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <DashPageHeader title="گزارش‌ها" subtitle="گزارش‌های منتشرشدهٔ پروژه‌هایی که در آن‌ها سرمایه‌گذاری کرده‌اید را مشاهده و دانلود کنید." />
      <ReportsView />
    </div>
  );
}
