import { RequireRole } from "@/components/layout/route-guard";
import { AdminCrops } from "@/components/dashboard/admin-crops";

export default function AdminCropsPage() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminCrops />
    </RequireRole>
  );
}
