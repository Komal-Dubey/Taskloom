import { addDays, formatDay, toDay } from "@/lib/days";
import type { WorkItem } from "@/lib/work";

// Builds the three standup answers from what really happened in the app
export function getStandup(items: WorkItem[], today: string) {
  const activity = items.flatMap((item) =>
    item.activity.map(({ text, at }) => ({
      day: toDay(new Date(at)),
      line: `${item.title}: ${text}`,
    }))
  );
  const lastDay = activity
    .map((entry) => entry.day)
    .filter((day) => day < today)
    .sort()
    .at(-1);

  const mine = items.filter((item) => item.isMine && !item.done);
  const blocked = mine.filter((item) => item.blockers.length > 0);
  const next = mine.filter(
    (item) =>
      item.blockers.length === 0 && (item.started || (item.due !== null && item.due <= today))
  );

  return [
    {
      title: !lastDay || lastDay === addDays(today, -1) ? "Yesterday" : `Last time (${formatDay(lastDay)})`,
      lines: [
        ...new Set(activity.filter((entry) => entry.day === lastDay).map((entry) => entry.line)),
      ],
    },
    { title: "Today", lines: next.map((item) => item.title) },
    {
      title: "Blocked",
      lines: blocked.map((item) => `${item.title}: waiting for ${item.blockers[0].title}`),
    },
  ];
}
