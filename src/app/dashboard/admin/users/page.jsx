import { RequireRole } from "@/components/layout/route-guard";
import { AdminUsers } from "@/components/dashboard/admin-users";

export default function AdminUsersPage() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminUsers />
    </RequireRole>
  );
}
