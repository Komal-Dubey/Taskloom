import { apiRoute, readBody } from "@/lib/api-route";
import { getBlockers, makesLoop } from "@/lib/blocked";
import { BadRequestError, ConflictError, NotFoundError } from "@/lib/errors";
import { requireProject } from "@/lib/projects";
import { cleanTask } from "@/lib/task-input";
import { getTask } from "@/lib/tasks";
import { getMembers } from "@/lib/teams";
import { Task } from "@/models/Task";

type Params = { slug: string; number: string };

const MAX_HISTORY = 50;

async function requireTask({ slug, number }: Params) {
  const found = await requireProject(slug);
  const task = await Task.findOne({ project: found.project._id, number: Number(number) || 0 });
  if (!task) throw new NotFoundError("This task was deleted");
  return { ...found, task };
}

export const PATCH = apiRoute("api", async (request, params: Params) => {
  const { user, project, team, task } = await requireTask(params);
  const { columns } = project;
  const members = await getMembers(team);
  const changes = cleanTask(await readBody(request), columns, members);
  const lines: string[] = [];

  if (changes.assignee !== undefined && changes.assignee !== (task.assignee && String(task.assignee))) {
    const person = members.find((member) => member.id === changes.assignee);
    lines.push(person ? `gave this to ${person.name}` : "removed the assignee");
  }
  if (
    (changes.due !== undefined && changes.due !== task.due) ||
    (changes.start !== undefined && changes.start !== task.start)
  ) {
    lines.push("changed the dates");
  }
  const column = columns.find((item) => item.id === changes.column);
  const moved = column && column.id !== task.column;
  if (moved) lines.push(`moved this to ${column.name}`);

  task.set(changes);
  if (task.start && task.due && task.start > task.due) {
    throw new BadRequestError("The start date is after the due date");
  }

  if (moved || changes.blockedBy) {
    const all = await Task.find({ project: project._id }).select("number title blockedBy doneAt");
    if (changes.blockedBy && makesLoop(task.number, changes.blockedBy, all)) {
      throw new ConflictError("These tasks would wait for each other");
    }
    const isDone = task.column === columns[columns.length - 1].id;
    const [blocker] = getBlockers(task, all);
    if (moved && isDone && blocker) {
      throw new ConflictError(`Finish #${blocker.number} ${blocker.title} first`);
    }
    if (moved) task.doneAt = isDone ? new Date() : null;
  }

  if (lines.length > 0) {
    const added = lines.map((text) => ({ user: user.id, text, at: new Date() }));
    task.set("history", [...task.history, ...added].slice(-MAX_HISTORY));
  }
  await task.save();
  return Response.json(await getTask(project, task.number));
});

export const DELETE = apiRoute("api", async (_request, params: Params) => {
  const { project, task } = await requireTask(params);
  await task.deleteOne();
  await Task.updateMany(
    { project: project._id, blockedBy: task.number },
    { $pull: { blockedBy: task.number } }
  );
  return Response.json({ message: "Deleted" });
});
