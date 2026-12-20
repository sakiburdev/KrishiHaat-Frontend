import { Suspense } from "react";
import { BatchesView } from "@/components/batch/batches-view";
import { BatchGridSkeleton } from "@/components/batch/batch-card-skeleton";

export const metadata = { title: "Harvest Batches" };

export default function BatchesPage() {
  return (
    <section className="py-12 lg:py-16">
      <div className="container-page space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="eyebrow">Harvest batches</p>
          <h1 className="heading-lg">Choose your harvest</h1>
          <p className="text-muted-foreground">
            Every batch comes straight from a verified farmer group. Pick your
            kilograms now and receive them after the harvest.
          </p>
        </div>

        <Suspense fallback={<BatchGridSkeleton />}>
          <BatchesView />
        </Suspense>
      </div>
    </section>
  );
}
