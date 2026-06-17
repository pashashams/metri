import { Suspense } from "react";

import { AppWalletPayment } from "@/components/app/AppWalletPayment";
import { LoadingState } from "@/components/ui/ApiStates";

export const metadata = { title: "پرداخت | متری" };

export default function WalletPaymentPage() {
  // AppWalletPayment reads ?amount=&ref= via useSearchParams → must sit under Suspense.
  return (
    <Suspense fallback={<LoadingState rows={3} />}>
      <AppWalletPayment />
    </Suspense>
  );
}
