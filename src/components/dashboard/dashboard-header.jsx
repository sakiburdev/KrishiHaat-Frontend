import { cn } from "@/lib/utils";

export function DashboardHeader({
  eyebrow = "Dashboard",
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="space-y-2">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        {title && <h1 className="heading-lg">{title}</h1>}
        {description && (
          <p className="max-w-2xl text-muted-foreground">{description}</p>
        )}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
