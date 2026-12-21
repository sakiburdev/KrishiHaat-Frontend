import { RequireRole } from "@/components/layout/route-guard";
import { PaymentsView } from "@/components/dashboard/payments-view";

export const metadata = { title: "Payments" };

export default function UserPaymentsPage() {
  return (
    <RequireRole roles={["user"]}>
      <PaymentsView />
    </RequireRole>
  );
}
