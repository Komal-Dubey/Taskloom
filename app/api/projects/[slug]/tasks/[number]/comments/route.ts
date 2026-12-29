import { apiRoute, readBody } from "@/lib/api-route";
import { BadRequestError, NotFoundError } from "@/lib/errors";
import { requireProject } from "@/lib/projects";
import { getTask } from "@/lib/tasks";
import { cleanText } from "@/lib/validate";
import { Task } from "@/models/Task";

type Params = { slug: string; number: string };

const MAX_COMMENTS = 500;

export const POST = apiRoute("api", async (request, params: Params) => {
  const { user, project } = await requireProject(params.slug);
  const text = cleanText((await readBody(request)).text, "Comment", 2000);

  const task = await Task.findOne({
    project: project._id,
    number: Number(params.number) || 0,
  });
  if (!task) throw new NotFoundError("This task was deleted");
  if (task.comments.length >= MAX_COMMENTS) {
    throw new BadRequestError("This task has too many comments");
  }

  task.set("comments", [...task.comments, { user: user.id, text, at: new Date() }]);
  await task.save();
  return Response.json(await getTask(project, task.number), { status: 201 });
});
