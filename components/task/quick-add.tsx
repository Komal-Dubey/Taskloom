"use client";

import { useState } from "react";
import { CornerDownLeft } from "lucide-react";
import { Avatar } from "@/components/shared/avatar";
import { DueDate } from "@/components/task/due-date";
import { PriorityIcon } from "@/components/task/priority-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TaskActions } from "@/hooks/use-tasks";
import { useToday } from "@/hooks/use-today";
import { readQuickAdd } from "@/lib/quick-add";
import type { Person } from "@/lib/types";

type Props = { people: Person[]; onAdd: TaskActions["add"] };

export function QuickAdd({ people, onAdd }: Props) {
  const today = useToday();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const { title, person, priority, due } = readQuickAdd(text, people, today ?? "");
  const mention = text.match(/@(\S*)$/)?.[1].toLowerCase();
  const suggestions =
    mention === undefined
      ? []
      : people.filter(({ username }) => username.startsWith(mention) && username !== mention);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title || busy) return;
    setBusy(true);
    const saved = await onAdd({ title, assignee: person?.username ?? null, priority, due });
    if (saved) setText("");
    setBusy(false);
  }

  function pick(username: string) {
    setText(`${text.replace(/@\S*$/, `@${username}`)} `);
    document.getElementById("quick-add")?.focus();
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="relative">
        <Input
          id="quick-add"
          value={text}
          maxLength={250}
          autoComplete="off"
          aria-label="Add a task"
          aria-describedby="quick-add-help"
          placeholder="Add a task, like: Fix login @name tomorrow !high"
          className="h-12 bg-card pr-14 dark:bg-card"
          onChange={(event) => setText(event.target.value)}
        />
        <Button
          type="submit"
          size="icon"
          className="absolute top-1 right-1"
          aria-label="Add task"
          disabled={!title || busy}
        >
          <CornerDownLeft />
        </Button>
      </div>

      <div
        id="quick-add-help"
        className="mt-2 flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground"
      >
        {suggestions.length > 0 ? (
          suggestions.slice(0, 5).map((item) => (
            <button
              key={item.username}
              type="button"
              className="flex items-center gap-1.5 rounded-full border bg-card py-0.5 pr-3 pl-0.5 text-foreground hover:bg-muted"
              onClick={() => pick(item.username)}
            >
              <Avatar person={item} className="size-6" />@{item.username}
            </button>
          ))
        ) : text ? (
          <>
            <span className="max-w-60 truncate text-foreground">{title || "Write a title"}</span>
            {person && (
              <span className="flex items-center gap-1.5">
                <Avatar person={person} className="size-5 text-[10px]" />
                {person.name}
              </span>
            )}
            <DueDate due={due} done={false} />
            {priority !== "none" && (
              <span className="flex items-center gap-1 capitalize">
                <PriorityIcon priority={priority} />
                {priority}
              </span>
            )}
          </>
        ) : (
          <span>
            @ gives it to someone, ! sets low, medium or high, and a day at the end sets the
            due date.
          </span>
        )}
      </div>
    </form>
  );
}
