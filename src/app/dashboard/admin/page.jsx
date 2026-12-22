import { RequireRole } from "@/components/layout/route-guard";
import { AdminOverview } from "@/components/dashboard/admin-overview";

export default function AdminDashboardPage() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminOverview />
    </RequireRole>
  );
}
