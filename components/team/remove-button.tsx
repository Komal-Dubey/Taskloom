"use client";

import { useRouter } from "next/navigation";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

const TEXT = {
  remove: {
    label: "Remove",
    title: "Remove this person?",
    text: "They lose access to the team. Their tasks stay, with nobody assigned.",
  },
  leave: {
    label: "Leave team",
    title: "Leave this team?",
    text: "You lose access to its projects. The owner can invite you again.",
  },
  cancel: {
    label: "Cancel invite",
    title: "Cancel this invite?",
    text: "You can invite this person again later.",
  },
};

type Props = { username: string; kind: keyof typeof TEXT };

export function RemoveButton({ username, kind }: Props) {
  const router = useRouter();
  const { busy, run } = useAction();
  const { label, title, text } = TEXT[kind];

  const remove = () =>
    run(async () => {
      await api.delete("/team/members", { data: { username } });
      router.refresh();
    });

  return (
    <ConfirmButton title={title} text={text} action={label} onConfirm={remove}>
      <Button variant="ghost" className="text-muted-foreground" disabled={busy}>
        {label}
      </Button>
    </ConfirmButton>
  );
}
