"use client";

import { useState } from "react";
import { AlignLeft, Columns3, List, Settings2 } from "lucide-react";
import { Board } from "@/components/board/board";
import { TaskList } from "@/components/list/task-list";
import { ProjectLoom } from "@/components/loom/project-loom";
import { ProjectSettings } from "@/components/projects/project-settings";
import { Empty } from "@/components/shared/empty";
import { QuickAdd } from "@/components/task/quick-add";
import { TaskPanel } from "@/components/task/task-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { type TaskActions, useTasks } from "@/hooks/use-tasks";
import { useUrlParam } from "@/hooks/use-url-param";
import { getColor } from "@/lib/colors";
import type { Person, Project, Task } from "@/lib/types";
import { cn } from "@/lib/utils";

const VIEWS = [
  { id: "board", label: "Board", icon: Columns3, View: Board },
  { id: "list", label: "List", icon: List, View: TaskList },
  { id: "loom", label: "Loom", icon: AlignLeft, View: ProjectLoom },
];

// Every view gets the same props. `tasks` are the filtered ones.
export type ViewProps = {
  project: Project;
  tasks: Task[];
  allTasks: Task[];
  people: Person[];
  onOpen: (number: number) => void;
  onUpdate: TaskActions["update"];
};

type Props = { project: Project; initialTasks: Task[]; people: Person[]; isOwner: boolean };

export function ProjectView({ project, initialTasks, people, isOwner }: Props) {
  const { tasks, ...actions } = useTasks(project.slug, initialTasks);
  const [viewId, setViewId] = useUrlParam("view");
  const [openTask, setOpenTask] = useUrlParam("task");
  const [text, setText] = useState("");
  const [person, setPerson] = useState("");

  const { View, id: activeId } = VIEWS.find((view) => view.id === viewId) ?? VIEWS[0];
  const task = tasks.find((item) => String(item.number) === openTask);
  const filtered = tasks.filter(
    (item) =>
      item.title.toLowerCase().includes(text.trim().toLowerCase()) &&
      (!person || (item.assignee ?? "nobody") === person)
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span
          className="h-8 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: getColor(project.color) }}
        />
        <h1 className="min-w-0 flex-1 text-2xl font-semibold tracking-tight break-words">
          {project.name}
        </h1>
        {isOwner && (
          <ProjectSettings project={project}>
            <Button variant="outline" aria-label="Project settings">
              <Settings2 />
              <span className="hidden sm:inline">Project settings</span>
            </Button>
          </ProjectSettings>
        )}
      </div>

      <QuickAdd people={people} onAdd={actions.add} />

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="View" className="flex rounded-lg bg-muted p-1">
          {VIEWS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              aria-pressed={id === activeId}
              onClick={() => setViewId(id === "board" ? null : id)}
              className={cn(
                "flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground hover:text-foreground",
                id === activeId && "bg-card text-foreground shadow-xs dark:bg-accent"
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
        <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
          <Input
            value={text}
            aria-label="Filter by title"
            placeholder="Filter tasks"
            className="min-w-0 flex-1 bg-card sm:w-44"
            onChange={(event) => setText(event.target.value)}
          />
          <NativeSelect
            aria-label="Filter by person"
            value={person}
            className="flex-1 sm:w-40"
            onChange={(event) => setPerson(event.target.value)}
          >
            <NativeSelectOption value="">Everyone</NativeSelectOption>
            {people.map(({ username, name }) => (
              <NativeSelectOption key={username} value={username}>
                {name}
              </NativeSelectOption>
            ))}
            <NativeSelectOption value="nobody">Nobody yet</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      {tasks.length === 0 ? (
        <Empty title="The board is empty" text="Type your first task in the box above and press Enter." />
      ) : filtered.length === 0 ? (
        <Empty title="No task matches" text="Try another word or choose Everyone." />
      ) : (
        <View
          project={project}
          tasks={filtered}
          allTasks={tasks}
          people={people}
          onOpen={(number) => setOpenTask(String(number))}
          onUpdate={actions.update}
        />
      )}

      {task && (
        <TaskPanel
          key={task.number}
          task={task}
          tasks={tasks}
          project={project}
          people={people}
          actions={actions}
          onClose={() => setOpenTask(null)}
        />
      )}
    </div>
  );
}
