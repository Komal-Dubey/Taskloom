"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loom } from "@/components/loom/loom";
import { api, getErrorMessage } from "@/lib/api";
import type { LoomTask } from "@/lib/loom";
import type { Person } from "@/lib/types";

type Props = { tasks: LoomTask[]; people: Person[] };

// A task id here is "project-slug/12"
export function TeamLoom({ tasks: initial, people }: Props) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initial);

  async function moveTask(id: string, dates: { start: string | null; due: string }) {
    const before = tasks;
    const [slug, number] = id.split("/");
    setTasks(tasks.map((task) => (task.id === id ? { ...task, ...dates } : task)));
    try {
      await api.patch(`/projects/${slug}/tasks/${number}`, dates);
    } catch (error) {
      setTasks(before);
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Loom
      tasks={tasks}
      people={people}
      onMove={moveTask}
      onOpen={(id) => router.push(`/projects/${id.replace("/", "?task=")}`)}
    />
  );
}
