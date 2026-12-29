import { ListChecks, Lock, MessageSquare } from "lucide-react";
import { Avatar } from "@/components/shared/avatar";
import { DueDate } from "@/components/task/due-date";
import { PriorityIcon } from "@/components/task/priority-icon";
import type { Person, Task } from "@/lib/types";

type Props = {
  task: Task;
  person: Person | undefined;
  blockers: Task[];
  isDone: boolean;
};

export function TaskCard({ task, person, blockers, isDone }: Props) {
  const doneSubtasks = task.subtasks.filter((item) => item.done).length;

  return (
    <div className="space-y-2.5 rounded-lg border bg-card p-3 text-left shadow-xs">
      <div className="flex items-start gap-2">
        <p className="min-w-0 flex-1 font-medium break-words">{task.title}</p>
        <PriorityIcon priority={task.priority} />
      </div>
      {blockers.length > 0 && !isDone && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Lock className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            Waiting for #{blockers[0].number} {blockers[0].title}
          </span>
        </p>
      )}
      <div className="flex min-h-7 items-center gap-3 text-xs text-muted-foreground">
        <span>#{task.number}</span>
        <DueDate due={task.due} done={isDone} />
        {task.subtasks.length > 0 && (
          <span className="flex items-center gap-1">
            <ListChecks className="size-3.5" aria-label="Subtasks" />
            {doneSubtasks}/{task.subtasks.length}
          </span>
        )}
        {task.comments.length > 0 && (
          <span className="flex items-center gap-1">
            <MessageSquare className="size-3.5" aria-label="Comments" />
            {task.comments.length}
          </span>
        )}
        {person && <Avatar person={person} className="ml-auto" />}
      </div>
    </div>
  );
}
