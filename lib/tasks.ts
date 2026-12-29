import type { QueryFilter } from "mongoose";
import type { ProjectRecord } from "@/lib/projects";
import type { Note, Task as TaskInfo } from "@/lib/types";
import { Task, type TaskDoc } from "@/models/Task";
import type { UserDoc } from "@/models/User";

type PersonDoc = Pick<UserDoc, "name" | "username">;
type NoteWithUser = { user: PersonDoc | null; text: string; at: Date };
type WithPeople = {
  assignee: PersonDoc | null;
  comments: NoteWithUser[];
  history: NoteWithUser[];
};

function toNote({ user, text, at }: NoteWithUser): Note {
  return {
    author: user && { name: user.name, username: user.username },
    text,
    at: at.toISOString(),
  };
}

export async function getTasks(filter: QueryFilter<TaskDoc>) {
  const tasks = await Task.find(filter)
    .sort({ order: 1 })
    .populate<WithPeople>({
      path: "assignee comments.user history.user",
      select: "name username",
    });

  return tasks.map((task) => ({
    projectId: String(task.project),
    task: {
      number: task.number,
      title: task.title,
      description: task.description,
      column: task.column,
      order: task.order,
      assignee: task.assignee?.username ?? null,
      priority: task.priority,
      start: task.start,
      due: task.due,
      subtasks: task.subtasks,
      blockedBy: [...task.blockedBy],
      doneAt: task.doneAt?.toISOString() ?? null,
      comments: task.comments.map(toNote),
      history: task.history.map(toNote).reverse(),
    } satisfies TaskInfo,
  }));
}

export async function getProjectTasks(project: ProjectRecord) {
  const found = await getTasks({ project: project._id });
  return found.map((item) => item.task);
}

export async function getTask(project: ProjectRecord, number: number) {
  const [found] = await getTasks({ project: project._id, number });
  return found.task;
}
