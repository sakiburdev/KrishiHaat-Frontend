import { RequireRole } from "@/components/layout/route-guard";
import { AdminTransactions } from "@/components/dashboard/admin-transactions";

export default function AdminTransactionsPage() {
  return (
    <RequireRole roles={["admin"]}>
      <AdminTransactions />
    </RequireRole>
  );
}
