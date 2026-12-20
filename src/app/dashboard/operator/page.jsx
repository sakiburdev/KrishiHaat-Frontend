import { RequireRole } from "@/components/layout/route-guard";
import { WelcomePanel } from "@/components/shared/welcome-panel";

export default function OperatorDashboardPage() {
  return (
    <RequireRole roles={["operator"]}>
      <WelcomePanel />
    </RequireRole>
  );
}
