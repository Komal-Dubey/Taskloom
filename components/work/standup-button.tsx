"use client";

import { Copy, Megaphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getStandup } from "@/lib/standup";
import type { WorkItem } from "@/lib/work";

type Props = { items: WorkItem[]; today: string };

export function StandupButton({ items, today }: Props) {
  const parts = getStandup(items, today);

  async function copyText() {
    const text = parts
      .map(({ title, lines }) =>
        [title, ...(lines.length > 0 ? lines : ["Nothing"]).map((line) => `- ${line}`)].join("\n")
      )
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Standup copied");
    } catch {
      toast.error("Copy did not work. Select the text and copy it.");
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Megaphone />
          Standup
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Your standup</DialogTitle>
          <DialogDescription>Written from your task history.</DialogDescription>
        </DialogHeader>
        {parts.map(({ title, lines }) => (
          <section key={title}>
            <h3 className="font-semibold">{title}</h3>
            {lines.length === 0 ? (
              <p className="mt-1 text-muted-foreground">Nothing</p>
            ) : (
              <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-primary">
                {lines.map((line) => (
                  <li key={line} className="break-words">
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <Button onClick={copyText}>
          <Copy />
          Copy standup
        </Button>
      </DialogContent>
    </Dialog>
  );
}
