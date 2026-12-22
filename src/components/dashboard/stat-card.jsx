import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  loading = false,
  format,
  className,
}) {
  const toneClass =
    tone === "success"
      ? "text-emerald-700 dark:text-emerald-400"
      : "text-foreground";

  const hasValue = value !== undefined && value !== null;
  const displayValue = hasValue
    ? format
      ? format(value)
      : value
    : "—";

  return (
    <div className={cn("rounded-2xl border bg-card p-5 shadow-sm", className)}>
      <div className="flex items-center justify-between gap-3">
        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </dt>
        {Icon && (
          <span className="grid size-11 place-items-center rounded-xl bg-primary/15 text-primary">
            <Icon className="size-5" />
          </span>
        )}
      </div>
      <dd className="mt-5">
        {loading ? (
          <Skeleton className="h-8 w-28" />
        ) : (
          <span
            className={cn(
              "block font-display text-3xl font-bold leading-none tracking-tight",
              toneClass,
            )}
          >
            {displayValue}
          </span>
        )}
        {hint && (
          <span className="mt-2.5 block text-xs leading-relaxed text-muted-foreground">
            {hint}
          </span>
        )}
      </dd>
    </div>
  );
}
