import type { CurrentUser } from "@/lib/auth";
import { getBlockers } from "@/lib/blocked";
import { getTasks } from "@/lib/tasks";
import type { TeamRecord } from "@/lib/teams";
import { Project } from "@/models/Project";
import { Task } from "@/models/Task";

// My tasks, plus tasks I touched, which the standup needs
export async function getWork(user: CurrentUser, team: TeamRecord) {
  const [projects, found] = await Promise.all([
    Project.find({ team: team._id }),
    getTasks({
      team: team._id,
      $or: [{ assignee: user.id }, { "history.user": user.id }, { "comments.user": user.id }],
    }),
  ]);
  const openTasks = await Task.find({ team: team._id, doneAt: null }).select(
    "project number title blockedBy doneAt"
  );

  return found.flatMap(({ projectId, task }) => {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return [];
    const { columns } = project;

    return {
      id: `${project.slug}/${task.number}`,
      title: task.title,
      number: task.number,
      priority: task.priority,
      due: task.due,
      done: Boolean(task.doneAt),
      started: task.column !== columns[0].id,
      isMine: task.assignee === user.username,
      project: { slug: project.slug, name: project.name, color: project.color },
      doneColumn: columns[columns.length - 1].id,
      blockers: getBlockers(
        task,
        openTasks.filter((item) => String(item.project) === projectId)
      ).map(({ number, title }) => ({ number, title })),
      activity: [
        ...task.history.filter((entry) => entry.author?.username === user.username),
        ...task.comments
          .filter((entry) => entry.author?.username === user.username)
          .map((entry) => ({ ...entry, text: "commented" })),
      ].map(({ text, at }) => ({ text, at })),
    };
  });
}

export type WorkItem = Awaited<ReturnType<typeof getWork>>[number];
