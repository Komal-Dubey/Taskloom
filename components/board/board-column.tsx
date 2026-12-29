import { useDroppable } from "@dnd-kit/core";
import { Check } from "lucide-react";
import type { Column } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = { column: Column; isLast: boolean; count: number; children: React.ReactNode };

export function BoardColumn({ column, isLast, count, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <section
      ref={setNodeRef}
      aria-label={column.name}
      className={cn(
        "flex w-72 shrink-0 snap-start flex-col rounded-xl bg-muted p-2.5 lg:w-auto lg:min-w-64 lg:flex-1 dark:bg-card",
        isOver && "outline-2 outline-primary"
      )}
    >
      <h2 className="flex items-center gap-2 px-1.5 pt-1 pb-3 font-semibold">
        {isLast && <Check className="size-4 text-primary" strokeWidth={3} aria-hidden />}
        <span className="truncate">{column.name}</span>
        <span className="font-normal text-muted-foreground">{count}</span>
      </h2>
      <ul className="min-h-24 flex-1 space-y-2 pb-8 dark:[&_button>div]:bg-popover">{children}</ul>
    </section>
  );
}
