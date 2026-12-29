"use client";

import { CalendarDays } from "lucide-react";
import { useToday } from "@/hooks/use-today";
import { addDays, formatDay } from "@/lib/days";
import { cn } from "@/lib/utils";

type Props = { due: string | null; done: boolean };

export function DueDate({ due, done }: Props) {
  const today = useToday();
  if (!due || !today) return null;

  const late = !done && due < today;
  const text =
    due === today ? "Today" : due === addDays(today, 1) ? "Tomorrow" : formatDay(due);

  return (
    <span
      className={cn(
        "flex items-center gap-1 whitespace-nowrap text-muted-foreground",
        late && "font-medium text-destructive"
      )}
    >
      <CalendarDays className="size-3.5" aria-hidden />
      {late ? `Late, ${text}` : text}
    </span>
  );
}
