"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { ColorPicker } from "@/components/projects/color-picker";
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

export function NewProjectButton({ color }: { color: string }) {
  const router = useRouter();
  const { busy, run } = useAction();

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      const { data } = await api.post("/projects", values);
      router.push(`/projects/${data.slug}`);
    });
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          New project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>Everyone in the team can work on it.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Project name" htmlFor="project-name">
            <Input id="project-name" name="name" maxLength={60} placeholder="Website launch" required />
          </Field>
          <ColorPicker value={color} />
          <Button type="submit" className="w-full" disabled={busy}>
            Create project
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
