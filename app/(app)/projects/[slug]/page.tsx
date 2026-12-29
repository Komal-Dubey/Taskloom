import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { ProjectView } from "@/components/projects/project-view";
import { getUser } from "@/lib/auth";
import { findProject, toProject } from "@/lib/projects";
import { getProjectTasks } from "@/lib/tasks";
import { getPeople } from "@/lib/teams";

type Props = { params: Promise<{ slug: string }> };

const getPageProject = cache(async (slug: string) => {
  const user = await getUser();
  if (!user) redirect("/login");
  const found = await findProject(slug, user);
  if (!found) notFound();
  return found;
});

export async function generateMetadata({ params }: Props) {
  const { project } = await getPageProject((await params).slug);
  return { title: project.name };
}

export default async function ProjectPage({ params }: Props) {
  const { project, team, isOwner } = await getPageProject((await params).slug);
  const [tasks, people] = await Promise.all([getProjectTasks(project), getPeople(team)]);

  return (
    <ProjectView
      project={toProject(project)}
      initialTasks={tasks}
      people={people}
      isOwner={isOwner}
    />
  );
}
