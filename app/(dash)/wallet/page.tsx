import { DashPageHeader } from "@/components/dashboard/widgets";
import { WalletView } from "@/components/dashboard/WalletView";

export const metadata = { title: "کیف پول | ملک متری" };

export default function WalletPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <DashPageHeader title="کیف پول" subtitle="موجودی، شارژ و تاریخچه تراکنش‌های خود را مدیریت کنید." />
      <WalletView />
    </div>
  );
}
