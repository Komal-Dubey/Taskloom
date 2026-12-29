"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Lock } from "lucide-react";
import type { ViewProps } from "@/components/projects/project-view";
import { Avatar } from "@/components/shared/avatar";
import { DueDate } from "@/components/task/due-date";
import { PriorityIcon } from "@/components/task/priority-icon";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { getBlockers } from "@/lib/blocked";
import type { Task } from "@/lib/types";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2, none: 3 };

type SortKey = "title" | "status" | "priority" | "due";

export function TaskList({ project, tasks, allTasks, people, onOpen, onUpdate }: ViewProps) {
  const [sort, setSort] = useState<{ key: SortKey; down: boolean }>({ key: "status", down: true });
  const columnIds = project.columns.map((column) => column.id);
  const lastColumn = columnIds.at(-1);

  const getValue: Record<SortKey, (task: Task) => string | number> = {
    title: (task) => task.title.toLowerCase(),
    status: (task) => columnIds.indexOf(task.column),
    priority: (task) => PRIORITY_ORDER[task.priority],
    due: (task) => task.due ?? "9999",
  };
  const value = getValue[sort.key];
  const sorted = [...tasks].sort(
    (a, b) => (value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0) * (sort.down ? 1 : -1)
  );

  function renderHead(key: SortKey, label: string, className = "") {
    const active = sort.key === key;
    const Arrow = sort.down ? ArrowDown : ArrowUp;
    return (
      <th
        className={`px-3 font-medium ${className}`}
        aria-sort={active ? (sort.down ? "ascending" : "descending") : undefined}
      >
        <button
          className="flex h-10 items-center gap-1 hover:text-foreground"
          onClick={() => setSort({ key, down: active ? !sort.down : true })}
        >
          {label}
          {active && <Arrow className="size-3.5" aria-hidden />}
        </button>
      </th>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <table className="w-full table-fixed text-left">
        <thead className="border-b text-sm text-muted-foreground">
          <tr>
            {renderHead("title", "Task")}
            {renderHead("status", "Status", "w-36 sm:w-44")}
            <th className="hidden w-44 px-3 font-medium lg:table-cell">Given to</th>
            {renderHead("priority", "Priority", "hidden w-28 md:table-cell")}
            {renderHead("due", "Due", "hidden w-36 sm:table-cell")}
          </tr>
        </thead>
        <tbody>
          {sorted.map((task) => {
            const person = people.find((item) => item.username === task.assignee);
            const isDone = task.column === lastColumn;
            return (
              <tr key={task.number} className="border-b last:border-0 hover:bg-muted/50">
                <td className="p-0">
                  <button
                    onClick={() => onOpen(task.number)}
                    className="flex min-h-13 w-full items-center gap-2 px-3 py-2 text-left font-medium"
                  >
                    {!isDone && getBlockers(task, allTasks).length > 0 && (
                      <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Blocked" />
                    )}
                    <span className="min-w-0 break-words">{task.title}</span>
                    <span className="hidden font-normal text-muted-foreground sm:inline">
                      #{task.number}
                    </span>
                  </button>
                </td>
                <td className="px-3">
                  <NativeSelect
                    aria-label={`Status of ${task.title}`}
                    className="w-full"
                    value={task.column}
                    onChange={(event) => onUpdate(task.number, { column: event.target.value })}
                  >
                    {project.columns.map((column) => (
                      <NativeSelectOption key={column.id} value={column.id}>
                        {column.name}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </td>
                <td className="hidden px-3 lg:table-cell">
                  {person && (
                    <span className="flex items-center gap-2">
                      <Avatar person={person} />
                      <span className="truncate">{person.name}</span>
                    </span>
                  )}
                </td>
                <td className="hidden px-3 md:table-cell">
                  {task.priority !== "none" && (
                    <span className="flex items-center gap-1 text-sm capitalize">
                      <PriorityIcon priority={task.priority} />
                      {task.priority}
                    </span>
                  )}
                </td>
                <td className="hidden px-3 text-sm sm:table-cell">
                  <DueDate due={task.due} done={isDone} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
