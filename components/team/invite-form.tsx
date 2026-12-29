"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/shared/avatar";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { Person } from "@/lib/types";

export function InviteForm() {
  const router = useRouter();
  const { busy, run } = useAction();
  const [text, setText] = useState("");
  const [found, setFound] = useState<Person[] | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const search = text.trim();
      const people =
        search.length < 2
          ? null
          : await api
              .get<Person[]>("/users", { params: { search } })
              .then((response) => response.data)
              .catch(() => null);
      if (active) setFound(people);
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text]);

  const invite = (username: string) =>
    run(async () => {
      await api.post("/team/members", { username });
      setText("");
      router.refresh();
    });

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4 sm:p-5">
      <Field
        label="Invite by username"
        htmlFor="invite"
        hint="They need a Taskloom account. They join after they accept."
      >
        <Input
          id="invite"
          value={text}
          autoComplete="off"
          autoCapitalize="none"
          placeholder="rahul-sharma"
          onChange={(event) => setText(event.target.value)}
        />
      </Field>
      <div aria-live="polite">
        {found?.length === 0 && (
          <p className="text-muted-foreground">No username starts with this</p>
        )}
        <ul className="divide-y">
          {found?.map((person) => (
            <li key={person.username} className="flex items-center gap-3 py-2">
              <Avatar person={person} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{person.name}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  @{person.username}
                </span>
              </span>
              <Button variant="outline" disabled={busy} onClick={() => invite(person.username)}>
                Invite
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
