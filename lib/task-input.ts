import { isDay } from "@/lib/days";
import { BadRequestError } from "@/lib/errors";
import type { Member } from "@/lib/teams";
import type { Column, Priority, Subtask, TaskChanges } from "@/lib/types";
import { cleanText } from "@/lib/validate";

const PRIORITIES: Priority[] = ["none", "low", "medium", "high"];

function cleanSubtasks(value: unknown): Subtask[] {
  if (!Array.isArray(value) || value.length > 50) throw new BadRequestError();
  return value.map((item) => ({
    id: cleanText(item?.id, "Subtask", 40),
    title: cleanText(item?.title, "Subtask", 200),
    done: item.done === true,
  }));
}

function cleanDay(value: unknown) {
  if (value !== null && !isDay(value)) throw new BadRequestError("Enter a valid date");
  return value;
}

type Body = Record<keyof TaskChanges, unknown>;

// Checks only the fields that were sent
export function cleanTask(body: Body, columns: Column[], members: Member[]) {
  const changes: Omit<TaskChanges, "assignee"> & { assignee?: string | null } = {};

  if ("title" in body) changes.title = cleanText(body.title, "Title", 200);
  if ("description" in body) {
    changes.description = String(body.description ?? "").slice(0, 5000);
  }
  if ("column" in body) {
    const column = columns.find((item) => item.id === body.column);
    if (!column) throw new BadRequestError("This column was removed");
    changes.column = column.id;
  }
  if ("order" in body) {
    if (!Number.isFinite(body.order)) throw new BadRequestError();
    changes.order = body.order as number;
  }
  if ("priority" in body) {
    changes.priority = PRIORITIES.find((item) => item === body.priority) ?? "none";
  }
  if ("start" in body) changes.start = cleanDay(body.start);
  if ("due" in body) changes.due = cleanDay(body.due);
  if ("subtasks" in body) changes.subtasks = cleanSubtasks(body.subtasks);
  if ("blockedBy" in body) {
    const numbers = Array.isArray(body.blockedBy) ? body.blockedBy : [];
    changes.blockedBy = [...new Set(numbers.filter(Number.isInteger))].slice(0, 20);
  }
  if ("assignee" in body) {
    const member = members.find(
      (item) => item.joined && item.username === body.assignee
    );
    if (body.assignee && !member) {
      throw new BadRequestError("This person is not in the team");
    }
    changes.assignee = member?.id ?? null;
  }
  return changes;
}
