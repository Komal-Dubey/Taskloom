"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { NewTeamDialog } from "@/components/team/new-team-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

type Props = { teams: { id: string; name: string }[]; openId: string };

export function TeamSwitcher({ teams, openId }: Props) {
  const router = useRouter();
  const { busy, run } = useAction();
  const [creating, setCreating] = useState(false);

  const openTeam = (id: string) =>
    run(async () => {
      await api.put("/team/open", { id });
      router.push("/work");
      router.refresh();
    });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-9 min-w-0 px-3" disabled={busy}>
            <span className="max-w-24 truncate sm:max-w-40">
              {teams.find((team) => team.id === openId)?.name}
            </span>
            <ChevronsUpDown className="text-muted-foreground" aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-60">
          {teams.map((team) => (
            <DropdownMenuItem key={team.id} onSelect={() => openTeam(team.id)}>
              <span className="truncate">{team.name}</span>
              {team.id === openId && <Check className="ml-auto text-primary" />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setCreating(true)}>
            <Plus />
            New team
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <NewTeamDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
