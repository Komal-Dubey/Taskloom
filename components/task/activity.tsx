"use client";

import { useState } from "react";
import { Avatar } from "@/components/shared/avatar";
import { TimeText } from "@/components/shared/time-text";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Task } from "@/lib/types";

type Props = { task: Task; onComment: (text: string) => Promise<boolean> };

export function Activity({ task, onComment }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    if (await onComment(text)) setText("");
    setBusy(false);
  }

  return (
    <>
      <section className="space-y-4">
        <h3 className="font-semibold">Comments</h3>
        {task.comments.map((comment) => (
          <div key={comment.at} className="flex gap-3">
            <Avatar person={comment.author} />
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {comment.author?.name ?? "Someone"}
                </span>{" "}
                <TimeText value={comment.at} ago />
              </p>
              <p className="break-words whitespace-pre-wrap">{comment.text}</p>
            </div>
          </div>
        ))}
        <form onSubmit={handleSubmit} className="space-y-2">
          <Textarea
            value={text}
            maxLength={2000}
            aria-label="Write a comment"
            placeholder="Write a comment"
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" variant="outline" disabled={busy || !text.trim()}>
            Add comment
          </Button>
        </form>
      </section>

      <details>
        <summary className="cursor-pointer font-semibold">History</summary>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {task.history.map((entry, index) => (
            <li key={index}>
              <span className="text-foreground">{entry.author?.name ?? "Someone"}</span>{" "}
              {entry.text}, <TimeText value={entry.at} ago />
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
