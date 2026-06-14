import { AppPageHeader } from "@/components/app/AppPageHeader";
import { ProfileView } from "@/components/dashboard/ProfileView";
import { AppProfileExtras } from "@/components/app/AppProfileExtras";

export const metadata = { title: "پروفایل | متری" };

export default function ProfilePage() {
  return (
    <div>
      <AppPageHeader title="پروفایل" subtitle="اطلاعات شخصی، حساب بانکی و تنظیمات حساب شما." />
      <div className="space-y-5">
        <ProfileView />
        <AppProfileExtras />
      </div>
    </div>
  );
}
