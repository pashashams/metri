import { AppProjectDetail } from "@/components/app/AppProjectDetail";

export const metadata = { title: "جزئیات پروژه | متری" };

export default function AppProjectDetailPage({ params }: { params: { id: string } }) {
  return <AppProjectDetail slug={params.id} />;
}
