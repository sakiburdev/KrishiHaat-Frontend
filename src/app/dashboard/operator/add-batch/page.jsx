import { RequireRole } from "@/components/layout/route-guard";
import { AddBatch } from "@/components/dashboard/add-batch";

export default function AddBatchPage() {
  return (
    <RequireRole roles={["operator"]}>
      <AddBatch />
    </RequireRole>
  );
}
