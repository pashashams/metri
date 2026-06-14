import { AppPageHeader } from "@/components/app/AppPageHeader";
import { AppProjectsView } from "@/components/app/AppProjectsView";

export const metadata = { title: "پروژه‌ها | متری" };

export default function AppProjectsPage() {
  return (
    <div>
      <AppPageHeader title="پروژه‌ها" subtitle="پروژه‌های باز برای سرمایه‌گذاری متری." />
      <AppProjectsView />
    </div>
  );
}
