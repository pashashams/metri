import { Suspense } from "react";

import { AppInvest } from "@/components/app/AppInvest";
import { LoadingState } from "@/components/ui/ApiStates";

export const metadata = { title: "سرمایه‌گذاری | متری" };

export default function AppInvestPage() {
  // AppInvest reads ?project= via useSearchParams → must sit under Suspense.
  return (
    <Suspense fallback={<LoadingState rows={4} />}>
      <AppInvest />
    </Suspense>
  );
}
