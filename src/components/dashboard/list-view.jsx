import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";

export function ListView({
  status,
  message,
  onRetry,
  isEmpty,
  empty,
  children,
}) {
  if (status === "loading") {
    return (
      <div className="space-y-3" aria-busy="true">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-2xl" />
        ))}
      </div>
    );
  }
  if (status === "error")
    return <ErrorState message={message} onRetry={onRetry} />;
  if (isEmpty) return empty;
  return children;
}
