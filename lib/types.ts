export type Role = "owner" | "member";
export type Priority = "none" | "low" | "medium" | "high";

export type Person = { name: string; username: string };
export type Column = { id: string; name: string };
export type Subtask = { id: string; title: string; done: boolean };
export type Note = { author: Person | null; text: string; at: string };

export type Task = {
  number: number;
  title: string;
  description: string;
  column: string;
  order: number;
  assignee: string | null;
  priority: Priority;
  start: string | null;
  due: string | null;
  subtasks: Subtask[];
  blockedBy: number[];
  doneAt: string | null;
  comments: Note[];
  history: Note[];
};

export type TaskChanges = Partial<
  Omit<Task, "number" | "doneAt" | "comments" | "history">
>;

export type Project = {
  slug: string;
  name: string;
  color: string;
  columns: Column[];
};
