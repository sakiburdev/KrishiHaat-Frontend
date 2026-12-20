import { RequireRole } from "@/components/layout/route-guard";
import { WelcomePanel } from "@/components/shared/welcome-panel";

export default function AdminDashboardPage() {
  return (
    <RequireRole roles={["admin"]}>
      <WelcomePanel />
    </RequireRole>
  );
}
