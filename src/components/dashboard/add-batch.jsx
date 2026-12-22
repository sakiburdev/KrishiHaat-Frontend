"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BatchForm } from "@/components/dashboard/batch-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { VerificationBanner } from "@/components/dashboard/verification-banner";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { useFetch } from "@/lib/use-fetch";

export function AddBatch() {
  const { user } = useAuth();
  const router = useRouter();
  const crops = useFetch("/api/crops", {
    auth: false,
    enabled: Boolean(user?.isVerified),
  });

  if (!user.isVerified) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader title="Add a Batch" />
        <VerificationBanner />
        <EmptyState
          icon={Lock}
          title="Add Batch is locked"
          text="Once an admin verifies your account, you can list your upcoming harvest here."
          action={
            <Link
              href="/dashboard/operator"
              className={buttonVariants({ variant: "outline" })}
            >
              Back to overview
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title="Add a Batch"
        description="List an upcoming harvest. Buyers can pre-order right away."
      />

      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        {crops.status === "loading" && <Skeleton className="h-96 w-full" />}
        {crops.status === "error" && (
          <ErrorState message={crops.message} onRetry={crops.reload} />
        )}
        {crops.status === "ready" && (
          <BatchForm
            mode="create"
            crops={crops.data.crops}
            operator={user}
            onDone={() => router.push("/dashboard/operator/my-batches")}
          />
        )}
      </div>
    </div>
  );
}
