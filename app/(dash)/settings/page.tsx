import { DashPageHeader } from "@/components/dashboard/widgets";
import { SettingsView } from "@/components/dashboard/SettingsView";

export const metadata = { title: "تنظیمات | ملک متری" };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-[920px] space-y-6">
      <DashPageHeader title="تنظیمات" subtitle="اطلاعات حساب، احراز هویت و ترجیحات سرمایه‌گذاری خود را مدیریت کنید." />
      <SettingsView />
    </div>
  );
}
