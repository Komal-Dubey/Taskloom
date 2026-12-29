"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ThreadBar } from "@/components/loom/thread-bar";
import { Avatar } from "@/components/shared/avatar";
import { Button } from "@/components/ui/button";
import { useToday } from "@/hooks/use-today";
import { addDays, daysBetween, formatDay, getWeekday } from "@/lib/days";
import { LOOM_DAYS, type LoomTask, getMonday, weave } from "@/lib/loom";
import type { Person } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLUMNS = { gridTemplateColumns: `repeat(${LOOM_DAYS}, minmax(0, 1fr))` };
const LINES = { ...COLUMNS, backgroundSize: `${100 / LOOM_DAYS}% 100%` };

type Props = {
  tasks: LoomTask[];
  people: Person[];
  onOpen: (id: string) => void;
  onMove: (id: string, dates: { start: string | null; due: string }) => void;
};

export function Loom({ tasks, people, onOpen, onMove }: Props) {
  const today = useToday();
  const [weeks, setWeeks] = useState(0);
  if (!today) return <div className="h-96 rounded-xl bg-muted" />;

  const firstDay = addDays(getMonday(today), weeks * 7);
  const todayIndex = daysBetween(firstDay, today);
  const days = Array.from({ length: LOOM_DAYS }, (_, index) => addDays(firstDay, index));
  const noDate = tasks.filter((task) => !task.due && !task.done).length;

  const rows = [...people, null].map((person) => ({
    person,
    threads: weave(
      tasks.filter((task) => task.assignee === (person?.username ?? null)),
      firstDay
    ),
  }));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto font-medium">
          {formatDay(firstDay)} to {formatDay(days[LOOM_DAYS - 1])}
        </p>
        <Button variant="outline" size="icon" aria-label="Earlier" onClick={() => setWeeks(weeks - 2)}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" onClick={() => setWeeks(0)}>
          Today
        </Button>
        <Button variant="outline" size="icon" aria-label="Later" onClick={() => setWeeks(weeks + 2)}>
          <ChevronRight />
        </Button>
      </div>

      <div className="relative overflow-x-auto rounded-xl border bg-card">
        <div className="min-w-[62rem]">
          <div className="flex border-b text-xs text-muted-foreground">
            <div className="sticky left-0 z-10 w-14 shrink-0 border-r bg-card sm:w-44" />
            <div className="grid flex-1" style={COLUMNS}>
              {days.map((day, index) => {
                const isWeekend = getWeekday(day) % 6 === 0;
                return (
                  <div
                    key={day}
                    className={cn("py-2 text-center", isWeekend && "bg-muted")}
                  >
                    <span className="block h-4 whitespace-nowrap">
                      {(index === 0 || day.endsWith("-01")) && formatDay(day).split(" ")[1]}
                    </span>
                    <span
                      className={cn(
                        "mx-auto mt-0.5 flex size-6 items-center justify-center rounded-full",
                        index === todayIndex && "bg-primary font-semibold text-primary-foreground"
                      )}
                    >
                      {Number(day.slice(8))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {rows.map(({ person, threads }) =>
            person || threads.length > 0 ? (
              <div key={person?.username ?? "nobody"} className="flex border-b last:border-0">
                <div className="sticky left-0 z-10 flex w-14 shrink-0 items-center gap-2.5 border-r bg-card px-3 sm:w-44">
                  <Avatar person={person} />
                  <span className="hidden truncate font-medium sm:block">
                    {person?.name ?? "Nobody yet"}
                  </span>
                </div>
                <div
                  className="day-lines relative grid min-h-16 flex-1 content-center py-2"
                  style={LINES}
                >
                  {todayIndex >= 0 && todayIndex < LOOM_DAYS && (
                    <span
                      className="absolute inset-y-0 bg-primary/10"
                      style={{
                        left: `${(todayIndex / LOOM_DAYS) * 100}%`,
                        width: `${100 / LOOM_DAYS}%`,
                      }}
                    />
                  )}
                  {threads.map((thread) => (
                    <ThreadBar
                      key={thread.id}
                      thread={thread}
                      late={!thread.done && thread.due! < today}
                      onOpen={() => onOpen(thread.id)}
                      onMove={(dates) => onMove(thread.id, dates)}
                    />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        <span className="hidden lg:inline">Drag a thread to move its dates. </span>
        {noDate > 0 &&
          `${noDate} open ${noDate === 1 ? "task has" : "tasks have"} no due date, so it is not here.`}
      </p>
    </div>
  );
}
