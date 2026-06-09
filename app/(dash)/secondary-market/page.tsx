import { DashPageHeader } from "@/components/dashboard/widgets";
import { Badge } from "@/components/ui/primitives";
import { SecondaryMarketView } from "@/components/dashboard/SecondaryMarketView";

export const metadata = { title: "بازار ثانویه | ملک متری" };

export default function SecondaryMarketPage() {
  return (
    <div className="mx-auto max-w-[1240px] space-y-6">
      <DashPageHeader
        title="بازار ثانویه"
        subtitle="سهم متری خود را در بازاری شفاف و تحت نظارت بفروشید یا متر بیشتری از پروژه‌های فعال خریداری کنید."
        action={<Badge tone="success">بازار باز</Badge>}
      />
      <SecondaryMarketView />
    </div>
  );
}
