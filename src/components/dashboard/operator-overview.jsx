"use client";
import Link from "next/link";
import { Boxes, PackageOpen, PackagePlus, Scale, Wallet } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { VerificationBanner } from "@/components/dashboard/verification-banner";
import { ErrorState } from "@/components/shared/error-state";
import { useAuth } from "@/components/providers/auth-provider";
import { useFetch } from "@/lib/use-fetch";
import { formatBDT, formatKg } from "@/lib/format";

export function OperatorOverview() {
  const { user } = useAuth();
  const { status, data, message, reload } = useFetch("/api/operator/stats");
  const loading = status === "loading";

  return (
    <div className="space-y-8">
      <PageHeader
        title={user.farmName || "Operator dashboard"}
        description="Your harvest batches and sales at a glance."
        actions={
          <>
            <Link
              href="/dashboard/operator/my-batches"
              className={buttonVariants({ variant: "outline", className: "gap-2" })}
            >
              My Batches
            </Link>
            {user.isVerified ? (
              <Link
                href="/dashboard/operator/add-batch"
                className={buttonVariants({ className: "gap-2" })}
              >
                <PackagePlus className="size-4" /> Add Batch
              </Link>
            ) : (
              <Button disabled className="gap-2">
                <PackagePlus className="size-4" /> Add Batch
              </Button>
            )}
          </>
        }
      />

      {!user.isVerified && <VerificationBanner />}

      {status === "error" ? (
        <ErrorState message={message} onRetry={reload} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Boxes}
            label="Total Batches"
            value={data?.totalBatches}
            loading={loading}
            hint="All batches you created"
          />
          <StatCard
            icon={PackageOpen}
            label="Open Batches"
            value={data?.openBatches}
            loading={loading}
            hint="Taking pre-orders"
          />
          <StatCard
            icon={Scale}
            label="Total Kg Sold"
            value={data?.totalKgSold}
            loading={loading}
            format={(n) => formatKg(Math.round(n))}
            hint="From paid orders"
          />
          <StatCard
            icon={Wallet}
            label="Total Revenue"
            value={data?.totalRevenue}
            loading={loading}
            format={(n) => formatBDT(Math.round(n))}
            hint="Refunds are not counted"
          />
        </div>
      )}
    </div>
  );
}
