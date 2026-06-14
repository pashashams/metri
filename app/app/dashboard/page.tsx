import { DashPageHeader } from "@/components/dashboard/widgets";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata = { title: "داشبورد | متری" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <DashPageHeader
        title="داشبورد سرمایه‌گذاری شما"
        subtitle="نمای کلی از دارایی‌ها و عملکرد سرمایه‌گذاری‌های شما."
      />
      <DashboardView />
    </div>
  );
}
