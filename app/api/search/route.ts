import { apiRoute } from "@/lib/api-route";
import { requireTeam } from "@/lib/teams";
import { Project } from "@/models/Project";
import { Task } from "@/models/Task";

// Everything the Ctrl+K box can jump to. It filters in the browser.
export const GET = apiRoute("api", async () => {
  const { team } = await requireTeam();
  const [projects, tasks] = await Promise.all([
    Project.find({ team: team._id }).select("slug name"),
    Task.find({ team: team._id }).select("project number title").sort({ _id: -1 }).limit(500),
  ]);

  const byId = new Map(projects.map((project) => [project.id as string, project]));
  return Response.json([
    ...projects.map(({ slug, name }) => ({
      label: name,
      hint: "Project",
      href: `/projects/${slug}`,
    })),
    ...tasks.flatMap(({ project, number, title }) => {
      const parent = byId.get(String(project));
      return parent
        ? {
            label: title,
            hint: `${parent.name} #${number}`,
            href: `/projects/${parent.slug}?task=${number}`,
          }
        : [];
    }),
  ]);
});
