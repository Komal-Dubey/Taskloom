"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { DueDate } from "@/components/task/due-date";
import { PriorityIcon } from "@/components/task/priority-icon";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import { getColor } from "@/lib/colors";
import type { WorkItem } from "@/lib/work";

export function WorkRow({ item }: { item: WorkItem }) {
  const router = useRouter();
  const { busy, run } = useAction();
  const { project, number, title, blockers } = item;
  const isBlocked = blockers.length > 0;

  const finish = () =>
    run(async () => {
      await api.patch(`/projects/${project.slug}/tasks/${number}`, { column: item.doneColumn });
      router.refresh();
    });

  return (
    <li className="flex items-center border-b last:border-0 hover:bg-muted/50">
      <button
        onClick={finish}
        disabled={busy || isBlocked}
        aria-label={isBlocked ? `${title} is blocked` : `Finish ${title}`}
        className="group flex size-12 shrink-0 items-center justify-center"
      >
        {isBlocked ? (
          <Lock className="size-4 text-muted-foreground" />
        ) : (
          <span className="flex size-5.5 items-center justify-center rounded-full border-2 border-input text-transparent group-hover:border-primary group-hover:text-primary group-disabled:border-primary group-disabled:text-primary">
            <Check className="size-3.5" strokeWidth={3} />
          </span>
        )}
      </button>
      <Link
        href={`/projects/${project.slug}?task=${number}`}
        className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-0.5 py-3 pr-4"
      >
        <span className="w-full min-w-0 sm:w-auto sm:flex-1">
          <span className="block font-medium break-words">{title}</span>
          {isBlocked && (
            <span className="block text-sm text-muted-foreground">
              Waiting for #{blockers[0].number} {blockers[0].title}
            </span>
          )}
        </span>
        <PriorityIcon priority={item.priority} />
        <span className="text-sm">
          <DueDate due={item.due} done={false} />
        </span>
        <span className="flex max-w-40 items-center gap-2 text-sm text-muted-foreground">
          <span
            className="h-3.5 w-1 shrink-0 rounded-full"
            style={{ backgroundColor: getColor(project.color) }}
          />
          <span className="truncate">{project.name}</span>
        </span>
      </Link>
    </li>
  );
}
