import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}) {
  const toneClass =
    tone === "success"
      ? "text-emerald-700 dark:text-emerald-400"
      : "text-foreground";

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
        <span
          className={cn(
            "block font-display text-3xl font-bold leading-none tracking-tight",
            toneClass,
          )}
        >
          {value}
        </span>
        {hint && (
          <span className="mt-2.5 block text-xs leading-relaxed text-muted-foreground">
            {hint}
          </span>
        )}
      </dd>
    </div>
  );
}
