import { RequireRole } from "@/components/layout/route-guard";
import { WelcomePanel } from "@/components/shared/welcome-panel";

export default function UserDashboardPage() {
  return (
    <RequireRole roles={["user"]}>
      <WelcomePanel />
    </RequireRole>
  );
}
