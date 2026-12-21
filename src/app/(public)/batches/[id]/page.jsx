import { Suspense } from "react";
import { BatchDetailsView } from "@/components/batch/batch-details-view";
import { PageLoader } from "@/components/shared/page-loader";

export const metadata = { title: "Harvest batch" };

export default function BatchDetailsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <BatchDetailsView />
    </Suspense>
  );
}
