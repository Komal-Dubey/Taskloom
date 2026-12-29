import { COLORS } from "@/lib/colors";
import type { Person } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = { person: Person | null | undefined; className?: string };

// The same person always gets the same colour
function pickColor(username: string) {
  const sum = [...username].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return COLORS[sum % COLORS.length].value;
}

export function Avatar({ person, className }: Props) {
  return (
    <span
      title={person?.name ?? "Nobody"}
      style={person ? { backgroundColor: pickColor(person.username) } : undefined}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white uppercase",
        !person && "border border-dashed border-input text-muted-foreground",
        className
      )}
    >
      {person ? person.name.charAt(0) : "?"}
    </span>
  );
}
