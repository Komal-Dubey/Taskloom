"use client";

import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Subtask } from "@/lib/types";

type Props = { subtasks: Subtask[]; onChange: (subtasks: Subtask[]) => void };

export function Subtasks({ subtasks, onChange }: Props) {
  function handleAdd(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = String(new FormData(form).get("subtask")).trim();
    if (!title) return;
    onChange([...subtasks, { id: crypto.randomUUID(), title, done: false }]);
    form.reset();
  }

  return (
    <section className="space-y-2">
      <h3 className="font-semibold">Subtasks</h3>
      <ul>
        {subtasks.map((subtask) => (
          <li key={subtask.id} className="group flex items-center gap-1">
            <label className="flex min-h-10 min-w-0 flex-1 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                className="size-4.5 shrink-0 accent-primary"
                checked={subtask.done}
                onChange={() =>
                  onChange(
                    subtasks.map((item) =>
                      item.id === subtask.id ? { ...item, done: !item.done } : item
                    )
                  )
                }
              />
              <span
                className={
                  subtask.done ? "min-w-0 break-words text-muted-foreground line-through" : "min-w-0 break-words"
                }
              >
                {subtask.title}
              </span>
            </label>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${subtask.title}`}
              className="text-muted-foreground"
              onClick={() => onChange(subtasks.filter((item) => item.id !== subtask.id))}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleAdd} className="flex gap-2">
        <Input name="subtask" maxLength={200} aria-label="New subtask" placeholder="Add a subtask" />
        <Button type="submit" variant="outline" size="icon" aria-label="Add subtask">
          <Plus />
        </Button>
      </form>
    </section>
  );
}
