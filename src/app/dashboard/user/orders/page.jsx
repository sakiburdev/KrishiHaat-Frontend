import { RequireRole } from "@/components/layout/route-guard";
import { OrdersView } from "@/components/dashboard/orders-view";

export const metadata = { title: "My Orders" };

export default function UserOrdersPage() {
  return (
    <RequireRole roles={["user"]}>
      <OrdersView />
    </RequireRole>
  );
}
