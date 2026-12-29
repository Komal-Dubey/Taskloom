"use client";

import { Check, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { makesLoop } from "@/lib/blocked";
import type { Task } from "@/lib/types";

type Props = { task: Task; tasks: Task[]; onChange: (blockedBy: number[]) => void };

export function Blockers({ task, tasks, onChange }: Props) {
  const chosen = tasks.filter((item) => task.blockedBy.includes(item.number));
  const options = tasks.filter(
    (item) =>
      !item.doneAt &&
      !task.blockedBy.includes(item.number) &&
      !makesLoop(task.number, [item.number], tasks)
  );

  return (
    <section className="space-y-2">
      <h3 className="font-semibold">Waiting for</h3>
      <ul>
        {chosen.map((item) => {
          const Icon = item.doneAt ? Check : Lock;
          return (
            <li key={item.number} className="flex min-h-10 items-center gap-2">
              <Icon
                className={item.doneAt ? "size-4 text-primary" : "size-4 text-muted-foreground"}
                aria-label={item.doneAt ? "Done" : "Not done"}
              />
              <span className="min-w-0 flex-1 truncate">
                #{item.number} {item.title}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
                aria-label={`Stop waiting for ${item.title}`}
                onClick={() => onChange(task.blockedBy.filter((number) => number !== item.number))}
              >
                <X />
              </Button>
            </li>
          );
        })}
      </ul>
      <NativeSelect
        value=""
        className="w-full"
        aria-label="Add a task that must finish first"
        disabled={options.length === 0}
        onChange={(event) => onChange([...task.blockedBy, Number(event.target.value)])}
      >
        <NativeSelectOption value="">
          {options.length === 0 ? "No other open tasks" : "Choose a task that must finish first"}
        </NativeSelectOption>
        {options.map((item) => (
          <NativeSelectOption key={item.number} value={item.number}>
            #{item.number} {item.title}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </section>
  );
}
