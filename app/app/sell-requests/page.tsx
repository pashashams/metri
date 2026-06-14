import { AppPageHeader } from "@/components/app/AppPageHeader";
import { AppStatusBadge } from "@/components/app/AppStatusBadge";
import { SecondaryMarketView } from "@/components/dashboard/SecondaryMarketView";

export const metadata = { title: "درخواست‌های فروش | متری" };

export default function SellRequestsPage() {
  return (
    <div>
      <AppPageHeader
        title="درخواست فروش"
        subtitle="سهم متری خود را در بازار ثانویه عرضه کنید یا متر بیشتری بخرید."
        action={<AppStatusBadge tone="success">بازار باز</AppStatusBadge>}
      />
      <SecondaryMarketView />
    </div>
  );
}
