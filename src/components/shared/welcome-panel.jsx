"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { RoleBadge } from "@/components/shared/role-badge";
import { useAuth } from "@/components/providers/auth-provider";

export function WelcomePanel() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="container-page section-y max-w-xl space-y-5">
      <p className="eyebrow">Temporary dashboard</p>
      <h1 className="heading-lg">Hello, {user?.name}</h1>
      <div className="space-y-2 rounded-xl border bg-card p-5 text-sm">
        <p>Email: {user?.email}</p>
        <p className="flex items-center gap-2">
          Role: <RoleBadge role={user?.role} />
        </p>
        {user?.role === "operator" && (
          <p>
            Verified: {user.isVerified ? "Yes" : "Not yet (waiting for admin)"}
          </p>
        )}
        {user?.farmName && <p>Farm: {user.farmName}</p>}
      </div>
      <div className="flex gap-3">
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Home
        </Link>
        <Button
          variant="secondary"
          onClick={async () => {
            router.push("/");
            await logout();
            toast.success("You have been logged out.");
          }}
        >
          Logout
        </Button>
      </div>
    </div>
  );
}
