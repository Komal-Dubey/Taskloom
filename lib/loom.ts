import { addDays, daysBetween, getWeekday } from "@/lib/days";

export const LOOM_DAYS = 28;
const LABEL_DAYS = 5;

export type LoomTask = {
  id: string;
  title: string;
  color: string;
  assignee: string | null;
  start: string | null;
  due: string | null;
  done: boolean;
  blocked: boolean;
};

export type Thread = LoomTask & {
  from: number;
  days: number;
  // Short threads keep some free room, so their name fits
  room: number;
  lane: number;
};

export function getMonday(day: string) {
  return addDays(day, -((getWeekday(day) + 6) % 7));
}

// Finds where each thread starts and ends, and puts threads that overlap in new lanes
export function weave(tasks: LoomTask[], firstDay: string): Thread[] {
  const laneEnds: number[] = [];

  return tasks
    .filter((task) => task.due)
    .map((task) => ({
      ...task,
      from: daysBetween(firstDay, task.start ?? task.due!),
      to: daysBetween(firstDay, task.due!),
    }))
    .filter((task) => task.to >= 0 && task.from < LOOM_DAYS)
    .sort((a, b) => a.from - b.from)
    .map(({ to, ...task }) => {
      const from = Math.max(0, task.from);
      const days = Math.min(LOOM_DAYS - 1, to) - from + 1;
      const room = Math.min(LOOM_DAYS - from, Math.max(days, LABEL_DAYS));

      let lane = laneEnds.findIndex((end) => end <= from);
      if (lane < 0) lane = laneEnds.length;
      laneEnds[lane] = from + room;
      return { ...task, from, days, room, lane };
    });
}
