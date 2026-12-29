import { apiRoute, readBody } from "@/lib/api-route";
import { cleanColor, cleanColumns, requireOwnProject } from "@/lib/projects";
import { cleanText } from "@/lib/validate";
import { Task } from "@/models/Task";

type Params = { slug: string };

export const PATCH = apiRoute("api", async (request, { slug }: Params) => {
  const { project } = await requireOwnProject(slug);
  const body = await readBody(request);

  const columns = cleanColumns(body.columns);
  project.name = cleanText(body.name, "Project name", 60);
  project.color = cleanColor(body.color);
  project.columns = columns;
  await project.save();

  // Tasks from a removed column go to the first one. The last column means done.
  const ids = columns.map((column) => column.id);
  const done = ids[ids.length - 1];
  const tasks = { project: project._id };
  await Task.updateMany({ ...tasks, column: { $nin: ids } }, { column: ids[0] });
  await Task.updateMany({ ...tasks, column: done, doneAt: null }, { doneAt: new Date() });
  await Task.updateMany({ ...tasks, column: { $ne: done } }, { doneAt: null });

  return Response.json({ message: "Saved" });
});

export const DELETE = apiRoute("api", async (_request, { slug }: Params) => {
  const { project } = await requireOwnProject(slug);
  await Task.deleteMany({ project: project._id });
  await project.deleteOne();
  return Response.json({ message: "Deleted" });
});
