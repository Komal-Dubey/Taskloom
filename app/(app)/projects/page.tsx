import Link from "next/link";
import { NewProjectButton } from "@/components/projects/new-project-button";
import { Empty } from "@/components/shared/empty";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressThread } from "@/components/shared/progress-thread";
import { COLORS, getColor } from "@/lib/colors";
import { getProjectList } from "@/lib/projects";
import { getPageTeam } from "@/lib/teams";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const { team, isOwner } = await getPageTeam();
  const projects = await getProjectList(team);
  const newButton = isOwner && (
    <NewProjectButton color={COLORS[projects.length % COLORS.length].id} />
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Projects" subtitle={team.name}>
        {projects.length > 0 && newButton}
      </PageHeader>

      {projects.length === 0 ? (
        <Empty
          title="No projects yet"
          text={
            isOwner
              ? "A project has its own board. Make one for each thing your team is working on."
              : "The team owner creates projects. They show up here for you."
          }
        >
          {newButton}
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link
                href={`/projects/${project.slug}`}
                className="flex h-full flex-col gap-6 rounded-xl border bg-card p-5 hover:border-input"
              >
                <h2 className="text-lg font-semibold break-words">{project.name}</h2>
                <div className="mt-auto space-y-2.5">
                  <ProgressThread
                    done={project.done}
                    total={project.total}
                    color={getColor(project.color)}
                  />
                  <p className="text-sm text-muted-foreground">
                    {project.total === 0
                      ? "No tasks yet"
                      : `${project.done} of ${project.total} done`}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
