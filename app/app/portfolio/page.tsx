import { AppPageHeader } from "@/components/app/AppPageHeader";
import { AppPortfolioView } from "@/components/app/AppPortfolioView";

export const metadata = { title: "دارایی‌ها | متری" };

export default function PortfolioPage() {
  return (
    <div>
      <AppPageHeader title="دارایی‌های من" subtitle="متر تحت مالکیت، ارزش و وضعیت سرمایه‌گذاری‌های شما." />
      <AppPortfolioView />
    </div>
  );
}
