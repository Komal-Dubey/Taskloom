"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

export function InviteBanner({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const { busy, run } = useAction();

  const answer = (accept: boolean) =>
    run(async () => {
      await api.post("/invites", { id, accept });
      if (accept) router.push("/team");
      router.refresh();
    });

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-secondary px-4 py-2.5 text-secondary-foreground sm:px-6">
      <p className="mr-auto">
        <strong>{name}</strong> invited you to join
      </p>
      <div className="flex gap-2">
        <Button className="h-9" disabled={busy} onClick={() => answer(true)}>
          Join team
        </Button>
        <Button variant="ghost" className="h-9" disabled={busy} onClick={() => answer(false)}>
          Decline
        </Button>
      </div>
    </div>
  );
}
