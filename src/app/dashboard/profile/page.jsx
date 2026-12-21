import { RequireRole } from "@/components/layout/route-guard";
import { ProfileView } from "@/components/dashboard/profile-view";

export const metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <RequireRole>
      <ProfileView />
    </RequireRole>
  );
}
