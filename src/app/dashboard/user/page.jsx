import { RequireRole } from "@/components/layout/route-guard";
import { UserOverview } from "@/components/dashboard/user-overview";

export const metadata = { title: "Dashboard" };

export default function UserDashboardPage() {
  return (
    <RequireRole roles={["user"]}>
      <UserOverview />
    </RequireRole>
  );
}
