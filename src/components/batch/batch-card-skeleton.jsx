import { Skeleton } from "@/components/ui/skeleton";

export function BatchCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-4 p-5">
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function BatchGridSkeleton({ count = 9 }) {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading harvest batches"
    >
      {Array.from({ length: count }, (_, i) => (
        <BatchCardSkeleton key={i} />
      ))}
    </div>
  );
}
