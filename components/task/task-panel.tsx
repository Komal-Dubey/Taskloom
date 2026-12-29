"use client";

import { Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { Field } from "@/components/shared/field";
import { Activity } from "@/components/task/activity";
import { Blockers } from "@/components/task/blockers";
import { Subtasks } from "@/components/task/subtasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { TaskActions } from "@/hooks/use-tasks";
import type { Person, Priority, Project, Task, TaskChanges } from "@/lib/types";

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "none", label: "No priority" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

type Props = {
  task: Task;
  tasks: Task[];
  project: Project;
  people: Person[];
  actions: TaskActions;
  onClose: () => void;
};

export function TaskPanel({ task, tasks, project, people, actions, onClose }: Props) {
  const save = (changes: TaskChanges) => actions.update(task.number, changes);

  // Text is saved when you leave the box
  function saveText(field: "title" | "description", value: string) {
    if (value.trim() !== task[field] && (value.trim() || field === "description")) {
      save({ [field]: value.trim() });
    }
  }

  function deleteTask() {
    onClose();
    actions.remove(task.number);
  }

  return (
    <Sheet open onOpenChange={onClose}>
      <SheetContent
        // Focus the panel, not the title, so phones do not open the keyboard
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
        className="gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-lg"
      >
        <div className="space-y-7 p-5 text-base sm:p-6">
          <div>
            <SheetTitle className="text-sm font-normal text-muted-foreground">
              {project.name} #{task.number}
            </SheetTitle>
            <SheetDescription className="sr-only">Change this task</SheetDescription>
            <Textarea
              defaultValue={task.title}
              aria-label="Title"
              maxLength={200}
              rows={1}
              className="-mx-2 mt-1 min-h-0 w-[calc(100%+1rem)] resize-none border-transparent bg-transparent px-2 text-xl font-semibold shadow-none md:text-xl dark:bg-transparent"
              onBlur={(event) => saveText("title", event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  event.currentTarget.blur();
                }
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Status" htmlFor="status">
              <NativeSelect
                id="status"
                className="w-full"
                value={task.column}
                onChange={(event) => save({ column: event.target.value })}
              >
                {project.columns.map((column) => (
                  <NativeSelectOption key={column.id} value={column.id}>
                    {column.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Priority" htmlFor="priority">
              <NativeSelect
                id="priority"
                className="w-full"
                value={task.priority}
                onChange={(event) => save({ priority: event.target.value as Priority })}
              >
                {PRIORITIES.map(({ value, label }) => (
                  <NativeSelectOption key={value} value={value}>
                    {label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
            <div className="col-span-2">
              <Field label="Given to" htmlFor="assignee">
                <NativeSelect
                  id="assignee"
                  className="w-full"
                  value={task.assignee ?? ""}
                  onChange={(event) => save({ assignee: event.target.value || null })}
                >
                  <NativeSelectOption value="">Nobody yet</NativeSelectOption>
                  {people.map(({ username, name }) => (
                    <NativeSelectOption key={username} value={username}>
                      {name} (@{username})
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <Field label="Start" htmlFor="start">
              <Input
                id="start"
                type="date"
                key={`start-${task.start}`}
                defaultValue={task.start ?? ""}
                max={task.due ?? undefined}
                onBlur={(event) => {
                  const start = event.target.value || null;
                  if (start !== task.start) save({ start });
                }}
              />
            </Field>
            <Field label="Due" htmlFor="due">
              <Input
                id="due"
                type="date"
                key={`due-${task.due}`}
                defaultValue={task.due ?? ""}
                min={task.start ?? undefined}
                onBlur={(event) => {
                  const due = event.target.value || null;
                  if (due !== task.due) save({ due });
                }}
              />
            </Field>
          </div>

          <Field label="Details" htmlFor="description">
            <Textarea
              id="description"
              defaultValue={task.description}
              maxLength={5000}
              placeholder="What needs to happen?"
              className="min-h-24"
              onBlur={(event) => saveText("description", event.target.value)}
            />
          </Field>

          <Subtasks subtasks={task.subtasks} onChange={(subtasks) => save({ subtasks })} />
          <Blockers task={task} tasks={tasks} onChange={(blockedBy) => save({ blockedBy })} />
          <Activity task={task} onComment={(text) => actions.comment(task.number, text)} />

          <ConfirmButton
            title="Delete this task?"
            text="Its comments and history are deleted too. This cannot be undone."
            action="Delete task"
            onConfirm={deleteTask}
          >
            <Button variant="destructive">
              <Trash2 />
              Delete task
            </Button>
          </ConfirmButton>
        </div>
      </SheetContent>
    </Sheet>
  );
}
