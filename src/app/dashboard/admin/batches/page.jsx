import { RequireRole } from "@/components/layout/route-guard";
import { AdminBatches } from "@/components/dashboard/admin-batches";

export default function AdminBatchesPage() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminBatches />
    </RequireRole>
  );
}
