"use client";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Tractor,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useFetch } from "@/lib/use-fetch";
import { formatBDT } from "@/lib/format";

export function AdminOverview() {
  const { status, data, message, reload } = useFetch("/api/admin/stats");
  const loading = status === "loading";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Platform overview"
        description="How KrishiHaat is doing right now."
      />

      {status === "error" ? (
        <ErrorState message={message} onRetry={reload} />
      ) : (
        <>
          {data?.pendingOperators > 0 && (
            <Link
              href="/dashboard/admin/users"
              className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <p className="text-sm font-medium">
                {data.pendingOperators}{" "}
                {data.pendingOperators === 1 ? "operator is" : "operators are"}{" "}
                waiting for verification.
              </p>
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold">
                Review <ArrowRight className="size-4" />
              </span>
            </Link>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              label="Total Users"
              value={data?.totalUsers}
              loading={loading}
              hint={data ? `${data.totalBuyers} buyers` : undefined}
            />
            <StatCard
              icon={Tractor}
              label="Total Operators"
              value={data?.totalOperators}
              loading={loading}
              hint={
                data
                  ? `${data.pendingOperators} waiting for verification`
                  : undefined
              }
            />
            <StatCard
              icon={Boxes}
              label="Total Batches"
              value={data?.totalBatches}
              loading={loading}
            />
            <StatCard
              icon={Wallet}
              label="Total Revenue"
              value={data?.totalRevenue}
              loading={loading}
              format={(n) => formatBDT(Math.round(n))}
              hint="Paid orders, refunds not counted"
            />
          </div>

          <section className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
            <div>
              <h2 className="text-lg font-semibold">
                Revenue by crop category
              </h2>
              <p className="text-sm text-muted-foreground">
                Which kinds of harvest bring in the most money.
              </p>
            </div>
            {loading && <Skeleton className="h-72 w-full" />}
            {status === "ready" && data.revenueByCategory.length === 0 && (
              <EmptyState
                icon={BarChart3}
                title="No sales yet"
                text="The chart appears after the first paid order."
              />
            )}
            {status === "ready" && data.revenueByCategory.length > 0 && (
              <RevenueChart data={data.revenueByCategory} />
            )}
          </section>
        </>
      )}
    </div>
  );
}
