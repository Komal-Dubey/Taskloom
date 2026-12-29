import { apiRoute, readBody } from "@/lib/api-route";
import { DEFAULT_COLUMNS, cleanColor } from "@/lib/projects";
import { requireOwnTeam } from "@/lib/teams";
import { createUnique } from "@/lib/unique";
import { cleanText } from "@/lib/validate";
import { Project } from "@/models/Project";

export const POST = apiRoute("api", async (request) => {
  const { team } = await requireOwnTeam();
  const body = await readBody(request);
  const name = cleanText(body.name, "Project name", 60);

  const project = await Project.create({
    team: team._id,
    name,
    slug: await createUnique(Project, "slug", name, "project"),
    color: cleanColor(body.color),
    columns: DEFAULT_COLUMNS,
  });
  return Response.json({ slug: project.slug }, { status: 201 });
});
