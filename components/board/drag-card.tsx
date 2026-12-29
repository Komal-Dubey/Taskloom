import { useDraggable, useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";

type Props = { number: number; onOpen: () => void; children: React.ReactNode };

export function DragCard({ number, onOpen, children }: Props) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: number });
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: number });

  return (
    <li ref={setDropRef} className="relative">
      {isOver && !isDragging && (
        <span className="absolute inset-x-0 -top-1.5 h-1 rounded-full bg-primary" />
      )}
      <button
        ref={setNodeRef}
        {...listeners}
        onClick={onOpen}
        className={cn(
          "block w-full rounded-lg select-none [-webkit-touch-callout:none]",
          isDragging && "opacity-40"
        )}
      >
        {children}
      </button>
    </li>
  );
}
