import { RequireRole } from "@/components/layout/route-guard";
import { OperatorOverview } from "@/components/dashboard/operator-overview";

export default function OperatorDashboardPage() {
  return (
    <RequireRole roles={["operator"]}>
      <OperatorOverview />
    </RequireRole>
  );
}
