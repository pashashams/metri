import { DashPageHeader } from "@/components/dashboard/widgets";
import { KycView } from "@/components/dashboard/KycView";

export const metadata = { title: "احراز هویت | متری" };

export default function KycPage() {
  return (
    <div className="mx-auto max-w-[920px] space-y-6">
      <DashPageHeader title="احراز هویت" subtitle="وضعیت احراز هویت و اطلاعات لازم برای تأیید آن را اینجا ببینید." />
      <KycView />
    </div>
  );
}
