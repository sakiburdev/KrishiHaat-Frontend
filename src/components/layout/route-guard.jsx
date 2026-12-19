"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { PageLoader } from "@/components/shared/page-loader";
import { dashboardPath } from "@/lib/constants";
import { safeNext } from "@/lib/format";

export function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = Boolean(user) && (!roles || roles.includes(user.role));

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (!allowed) {
      router.replace(dashboardPath(user.role));
    }
  }, [loading, user, allowed, pathname, router]);

  if (loading || !allowed) return <PageLoader />;
  return children;
}

export function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;
    const next = safeNext(
      new URLSearchParams(window.location.search).get("next"),
    );
    router.replace(next || dashboardPath(user.role));
  }, [loading, user, router]);

  if (loading || user) return <PageLoader />;
  return children;
}
