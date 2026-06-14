import { AppPageHeader } from "@/components/app/AppPageHeader";
import { AppWalletView } from "@/components/app/AppWalletView";

export const metadata = { title: "کیف پول | متری" };

export default function WalletPage() {
  return (
    <div>
      <AppPageHeader title="کیف پول" subtitle="موجودی، شارژ، برداشت و تراکنش‌های شما." />
      <AppWalletView />
    </div>
  );
}
