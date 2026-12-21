import { RequireRole } from "@/components/layout/route-guard";
import { MyBatches } from "@/components/dashboard/my-batches";

export default function MyBatchesPage() {
  return (
    <RequireRole roles={["operator"]}>
      <MyBatches />
    </RequireRole>
  );
}
