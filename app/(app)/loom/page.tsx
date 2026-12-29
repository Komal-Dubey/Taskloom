import { TeamLoom } from "@/components/loom/team-loom";
import { Empty } from "@/components/shared/empty";
import { PageHeader } from "@/components/shared/page-header";
import { getBlockers } from "@/lib/blocked";
import { getColor } from "@/lib/colors";
import { getPeople, getPageTeam } from "@/lib/teams";
import { Project } from "@/models/Project";
import { Task } from "@/models/Task";

export const metadata = { title: "Loom" };

export default async function LoomPage() {
  const { team } = await getPageTeam();
  const [people, projects, tasks] = await Promise.all([
    getPeople(team),
    Project.find({ team: team._id }).sort({ createdAt: 1 }),
    Task.find({ team: team._id })
      .select("project number title assignee start due blockedBy doneAt")
      .populate<{ assignee: { username: string } | null }>("assignee", "username"),
  ]);

  const threads = projects.flatMap((project) => {
    const mine = tasks.filter((task) => String(task.project) === project.id);
    return mine.map((task) => ({
      id: `${project.slug}/${task.number}`,
      title: task.title,
      color: getColor(project.color),
      assignee: task.assignee?.username ?? null,
      start: task.start,
      due: task.due,
      done: Boolean(task.doneAt),
      blocked: !task.doneAt && getBlockers(task, mine).length > 0,
    }));
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loom"
        subtitle="Every row is a person, every thread is a task, and every colour is a project."
      />
      {threads.length === 0 ? (
        <Empty
          title="No threads yet"
          text="Give a task a due date in any project and it shows up here."
        />
      ) : (
        <>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {projects.map((project) => (
              <li key={project.id} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-6 rounded-full"
                  style={{ backgroundColor: getColor(project.color) }}
                />
                {project.name}
              </li>
            ))}
          </ul>
          <TeamLoom tasks={threads} people={people} />
        </>
      )}
    </div>
  );
}
