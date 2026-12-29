import { useRef, useState } from "react";
import { Check, Lock } from "lucide-react";
import { addDays } from "@/lib/days";
import { LOOM_DAYS, type Thread } from "@/lib/loom";
import { cn } from "@/lib/utils";

type Props = {
  thread: Thread;
  late: boolean;
  onOpen: () => void;
  onMove: (dates: { start: string | null; due: string }) => void;
};

export function ThreadBar({ thread, late, onOpen, onMove }: Props) {
  const drag = useRef({ x: 0, dayWidth: 1, moved: false });
  const [shift, setShift] = useState<number | null>(null);

  // Mouse only: on touch screens a swipe scrolls the loom
  function handleDown(event: React.PointerEvent<HTMLButtonElement>) {
    drag.current.moved = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const width = event.currentTarget.parentElement!.clientWidth;
    drag.current = { x: event.clientX, dayWidth: width / LOOM_DAYS, moved: false };
    setShift(0);
  }

  function handleMove(event: React.PointerEvent) {
    if (shift === null) return;
    const days = Math.round((event.clientX - drag.current.x) / drag.current.dayWidth);
    if (days !== 0) drag.current.moved = true;
    setShift(days);
  }

  function handleUp() {
    if (shift) {
      onMove({
        start: thread.start && addDays(thread.start, shift),
        due: addDays(thread.due!, shift),
      });
    }
    setShift(null);
  }

  return (
    <button
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={() => setShift(null)}
      onClick={() => !drag.current.moved && onOpen()}
      style={{
        gridColumn: `${thread.from + 1} / span ${thread.room}`,
        gridRow: thread.lane + 1,
        transform: shift ? `translateX(${(shift / thread.room) * 100}%)` : undefined,
      }}
      className={cn(
        "group min-w-0 rounded-md py-1 text-left select-none",
        shift ? "z-10 cursor-grabbing" : "cursor-grab"
      )}
    >
      <span
        className={cn(
          "flex h-5 items-center gap-1 pl-1 text-xs font-medium group-hover:text-primary",
          thread.done && "text-muted-foreground",
          late && "text-destructive"
        )}
      >
        {thread.done && <Check className="size-3 shrink-0" strokeWidth={3} aria-label="Done" />}
        {thread.blocked && <Lock className="size-3 shrink-0" aria-label="Blocked" />}
        <span className="truncate">
          {late && "Late: "}
          {thread.title}
        </span>
      </span>
      <span
        className={cn("thread block h-2.5 rounded-full", thread.done && "opacity-40")}
        style={{
          width: `${(thread.days / thread.room) * 100}%`,
          backgroundColor: thread.color,
          backgroundSize: `${200 / thread.days}% 100%`,
          // An odd length starts one day later, so a gap never cuts the end
          backgroundPositionX: thread.days % 2 ? `${100 / (thread.days - 2)}%` : 0,
        }}
      />
    </button>
  );
}
