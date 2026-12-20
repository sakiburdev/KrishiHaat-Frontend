import { Suspense } from "react";
import { RequireRole } from "@/components/layout/route-guard";
import { PaymentResult } from "@/components/payment/payment-result";
import { PageLoader } from "@/components/shared/page-loader";

export const metadata = { title: "Payment failed" };

export default function PaymentFailPage() {
  return (
    <RequireRole roles={["user"]}>
      <Suspense fallback={<PageLoader />}>
        <PaymentResult kind="fail" />
      </Suspense>
    </RequireRole>
  );
}
