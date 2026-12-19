import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STYLES = {
  admin: "bg-secondary text-secondary-foreground",
  operator: "bg-primary/20 text-foreground",
  user: "bg-muted text-muted-foreground",
};

export function RoleBadge({ role, className }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        STYLES[role] ?? STYLES.user,
        className,
      )}
    >
      {ROLE_LABELS[role] ?? "User"}
    </Badge>
  );
}
