import { apiRoute, readBody } from "@/lib/api-route";
import { requireProject } from "@/lib/projects";
import { cleanTask } from "@/lib/task-input";
import { getProjectTasks, getTask } from "@/lib/tasks";
import { getMembers } from "@/lib/teams";
import { cleanText } from "@/lib/validate";
import { Project } from "@/models/Project";
import { Task } from "@/models/Task";

type Params = { slug: string };

export const GET = apiRoute("api", async (_request, { slug }: Params) => {
  const { project } = await requireProject(slug);
  return Response.json(await getProjectTasks(project));
});

export const POST = apiRoute("api", async (request, { slug }: Params) => {
  const { user, project, team } = await requireProject(slug);
  const { title, assignee, priority, due, column } = await readBody(request);

  const { columns } = project;
  const input = cleanTask(
    {
      title: cleanText(title, "Title", 200),
      assignee: assignee ?? null,
      priority,
      due: due ?? null,
      column: column ?? columns[0].id,
    } as Parameters<typeof cleanTask>[0],
    columns,
    await getMembers(team)
  );

  const counter = await Project.findOneAndUpdate(
    { _id: project._id },
    { $inc: { taskCount: 1 } },
    { returnDocument: "after" }
  );
  const number = counter!.taskCount;

  await Task.create({
    ...input,
    team: team._id,
    project: project._id,
    number,
    order: Date.now(),
    doneAt: input.column === columns[columns.length - 1].id ? new Date() : null,
    history: [{ user: user.id, text: "created this task" }],
  });
  return Response.json(await getTask(project, number), { status: 201 });
});
