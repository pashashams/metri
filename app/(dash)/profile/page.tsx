import { DashPageHeader } from "@/components/dashboard/widgets";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata = { title: "پروفایل | ملک متری" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <DashPageHeader title="پروفایل کاربری" subtitle="اطلاعات شخصی، احراز هویت و حساب بانکی خود را مدیریت کنید." />
      <ProfileView />
    </div>
  );
}
