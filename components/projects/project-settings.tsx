"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Plus, Trash2 } from "lucide-react";
import { ColorPicker } from "@/components/projects/color-picker";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { Project } from "@/lib/types";

type Props = { project: Project; children: React.ReactNode };

export function ProjectSettings({ project, children }: Props) {
  const router = useRouter();
  const { busy, run } = useAction();
  const [columns, setColumns] = useState(project.columns);
  const url = `/projects/${project.slug}`;

  const addColumn = () =>
    setColumns([...columns, { id: crypto.randomUUID(), name: "" }]);

  function moveUp(index: number) {
    const next = [...columns];
    [next[index - 1], next[index]] = [next[index], next[index - 1]];
    setColumns(next);
  }

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    run(async () => {
      await api.patch(url, { name: form.get("name"), color: form.get("color"), columns });
      // Tasks may have moved to another column, so load the page again
      window.location.reload();
    });
  }

  const deleteProject = () =>
    run(async () => {
      await api.delete(url);
      router.push("/projects");
      router.refresh();
    });

  return (
    <Dialog onOpenChange={() => setColumns(project.columns)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Project settings</DialogTitle>
          <DialogDescription>
            A task in the last column counts as done. If you remove a column, its tasks go
            to the first one.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Project name" htmlFor="edit-project-name">
            <Input
              id="edit-project-name"
              name="name"
              defaultValue={project.name}
              maxLength={60}
              required
            />
          </Field>
          <ColorPicker value={project.color} />

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Columns</legend>
            {columns.map((column, index) => (
              <div key={column.id} className="flex gap-1">
                <Input
                  value={column.name}
                  aria-label={`Column ${index + 1}`}
                  maxLength={40}
                  required
                  onChange={(event) =>
                    setColumns(
                      columns.map((item) =>
                        item.id === column.id ? { ...item, name: event.target.value } : item
                      )
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={index === 0}
                  aria-label={`Move ${column.name} up`}
                  onClick={() => moveUp(index)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={columns.length <= 2}
                  aria-label={`Remove ${column.name}`}
                  onClick={() => setColumns(columns.filter((item) => item.id !== column.id))}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
            {columns.length < 8 && (
              <Button type="button" variant="outline" onClick={addColumn}>
                <Plus />
                Add column
              </Button>
            )}
          </fieldset>

          <div className="flex flex-wrap justify-between gap-2">
            <ConfirmButton
              title={`Delete ${project.name}?`}
              text="All its tasks and comments are deleted too. This cannot be undone."
              action="Delete project"
              onConfirm={deleteProject}
            >
              <Button type="button" variant="destructive" disabled={busy}>
                Delete project
              </Button>
            </ConfirmButton>
            <Button type="submit" disabled={busy}>
              Save changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
