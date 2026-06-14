import { AppPageHeader } from "@/components/app/AppPageHeader";
import { KycView } from "@/components/dashboard/KycView";

export const metadata = { title: "احراز هویت | متری" };

export default function KycPage() {
  return (
    <div>
      <AppPageHeader title="احراز هویت" subtitle="وضعیت احراز هویت و اطلاعات لازم برای تأیید آن." />
      <div className="space-y-5">
        <KycView />
      </div>
    </div>
  );
}
