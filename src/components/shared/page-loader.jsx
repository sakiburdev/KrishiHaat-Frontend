import { LoaderCircle } from "lucide-react";

export function PageLoader({ label = "Loading..." }) {
  return (
    <div
      className="grid min-h-[50dvh] place-items-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <span className="text-sm">{label}</span>
      </div>
    </div>
  );
}
