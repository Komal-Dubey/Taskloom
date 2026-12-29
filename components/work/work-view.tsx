"use client";

import Link from "next/link";
import { Empty } from "@/components/shared/empty";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { StandupButton } from "@/components/work/standup-button";
import { WorkRow } from "@/components/work/work-row";
import { useToday } from "@/hooks/use-today";
import type { WorkItem } from "@/lib/work";

export function WorkView({ items }: { items: WorkItem[] }) {
  const today = useToday();
  if (!today) return <PageHeader title="My work" />;

  const open = items
    .filter((item) => item.isMine && !item.done)
    .sort((a, b) => ((a.due ?? "9999") < (b.due ?? "9999") ? -1 : 1));
  const groups = [
    { title: "Late", items: open.filter((item) => item.due && item.due < today) },
    { title: "Today", items: open.filter((item) => item.due === today) },
    { title: "Upcoming", items: open.filter((item) => item.due && item.due > today) },
    { title: "No date", items: open.filter((item) => !item.due) },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title="My work"
        subtitle={open.length > 0 && `${open.length} open ${open.length === 1 ? "task" : "tasks"}`}
      >
        <StandupButton items={items} today={today} />
      </PageHeader>

      {groups.length === 0 && (
        <Empty
          title="Nothing is waiting for you"
          text="Tasks given to you in any project of this team show up here, sorted by date."
        >
          <Button asChild>
            <Link href="/projects">Open projects</Link>
          </Button>
        </Empty>
      )}
      {groups.map((group) => (
        <section key={group.title} className="space-y-2.5">
          <h2 className={group.title === "Late" ? "font-semibold text-destructive" : "font-semibold"}>
            {group.title}{" "}
            <span className="font-normal text-muted-foreground">{group.items.length}</span>
          </h2>
          <ul className="overflow-hidden rounded-xl border bg-card">
            {group.items.map((item) => (
              <WorkRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
