import { ChevronDown, ChevronUp, Equal } from "lucide-react";
import type { Priority } from "@/lib/types";

const ICONS = {
  high: { icon: ChevronUp, className: "text-destructive" },
  medium: { icon: Equal, className: "text-primary" },
  low: { icon: ChevronDown, className: "text-muted-foreground" },
};

export function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === "none") return null;
  const { icon: Icon, className } = ICONS[priority];

  return (
    <Icon className={`size-4 ${className}`} strokeWidth={2.75} role="img" aria-label={`${priority} priority`} />
  );
}
