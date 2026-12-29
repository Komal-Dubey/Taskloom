import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import type { Task, TaskChanges } from "@/lib/types";

const REFRESH_MS = 8000;

// Changes show at once, then the server confirms them.
// The list also refreshes on its own, so teammates' changes appear.
export function useTasks(slug: string, initial: Task[]) {
  const url = `/projects/${slug}/tasks`;
  const [tasks, setTasks] = useState(initial);
  const saving = useRef(0);
  const version = useRef(0);

  const reload = useCallback(async () => {
    const before = version.current;
    const { data } = await api.get<Task[]>(url);
    // Skip an answer that is older than the latest change
    if (before === version.current && saving.current === 0) setTasks(data);
  }, [url]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) reload().catch(() => {});
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  async function save(request: () => Promise<unknown>) {
    version.current++;
    saving.current++;
    try {
      await request();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    } finally {
      saving.current--;
      version.current++;
    }
  }

  async function update(number: number, changes: TaskChanges) {
    setTasks((list) =>
      list.map((task) => (task.number === number ? { ...task, ...changes } : task))
    );
    await save(() => api.patch(`${url}/${number}`, changes));
    if (saving.current === 0) reload().catch(() => {});
  }

  async function add(values: { title: string } & TaskChanges) {
    return save(async () => {
      const { data } = await api.post<Task>(url, values);
      setTasks((list) => [...list, data]);
    });
  }

  async function remove(number: number) {
    setTasks((list) => list.filter((task) => task.number !== number));
    await save(() => api.delete(`${url}/${number}`));
    reload().catch(() => {});
  }

  async function comment(number: number, text: string) {
    return save(async () => {
      const { data } = await api.post<Task>(`${url}/${number}/comments`, { text });
      setTasks((list) => list.map((task) => (task.number === number ? data : task)));
    });
  }

  return { tasks, update, add, remove, comment };
}

export type TaskActions = Omit<ReturnType<typeof useTasks>, "tasks">;
