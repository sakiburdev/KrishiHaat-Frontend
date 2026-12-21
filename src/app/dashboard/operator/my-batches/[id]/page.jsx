import { RequireRole } from "@/components/layout/route-guard";
import { BatchOrders } from "@/components/dashboard/batch-orders";

export default function BatchOrdersPage() {
  return (
    <RequireRole roles={["operator"]}>
      <BatchOrders />
    </RequireRole>
  );
}
