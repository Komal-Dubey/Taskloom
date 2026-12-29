"use client";

import { useRouter } from "next/navigation";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

type Props = { open: boolean; onOpenChange: (open: boolean) => void };

export function NewTeamDialog({ open, onOpenChange }: Props) {
  const router = useRouter();
  const { busy, run } = useAction();

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      await api.post("/teams", values);
      onOpenChange(false);
      router.push("/team");
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New team</DialogTitle>
          <DialogDescription>
            It has its own projects and members. You will be the owner.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Team name" htmlFor="team-name">
            <Input id="team-name" name="name" maxLength={60} required />
          </Field>
          <Button type="submit" className="w-full" disabled={busy}>
            Create team
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
