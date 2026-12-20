import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function DateStamp({ date, className }) {
  const month = new Date(date)
    .toLocaleDateString("en-GB", { month: "short", timeZone: "Asia/Dhaka" })
    .toUpperCase();
  const day = new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    timeZone: "Asia/Dhaka",
  });

  return (
    <div
      className={cn(
        "w-12 overflow-hidden rounded-lg border bg-card text-center shadow-sm",
        className,
      )}
      role="img"
      aria-label={`Harvest date ${formatDate(date)}`}
    >
      <div className="bg-primary px-1 py-0.5 text-[10px] font-bold tracking-widest text-primary-foreground">
        {month}
      </div>
      <div className="py-1 font-display text-xl font-bold leading-none text-card-foreground">
        {day}
      </div>
    </div>
  );
}
