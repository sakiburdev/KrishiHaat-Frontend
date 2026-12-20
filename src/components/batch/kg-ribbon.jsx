import { formatKg } from "@/lib/format";

export function KgRibbon({ available, total }) {
  const sold = Math.max(0, total - available);
  const percent =
    total > 0 ? Math.min(100, Math.round((sold / total) * 100)) : 0;

  return (
    <div className="space-y-1.5">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Share of the harvest already pre-ordered"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{formatKg(available)} left</span>
        <span>{percent}% booked</span>
      </div>
    </div>
  );
}
