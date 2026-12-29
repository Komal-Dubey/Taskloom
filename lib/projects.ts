import type { HydratedDocument } from "mongoose";
import { type CurrentUser, requireUser } from "@/lib/auth";
import { COLORS } from "@/lib/colors";
import { BadRequestError, ForbiddenError, NotFoundError } from "@/lib/errors";
import { type TeamRecord, getRole } from "@/lib/teams";
import type { Column, Project as ProjectInfo } from "@/lib/types";
import { cleanText } from "@/lib/validate";
import { Project, type ProjectDoc } from "@/models/Project";
import { Task } from "@/models/Task";
import { Team } from "@/models/Team";

export type ProjectRecord = HydratedDocument<ProjectDoc>;

export const DEFAULT_COLUMNS: Column[] = [
  { id: "todo", name: "To do" },
  { id: "doing", name: "In progress" },
  { id: "review", name: "Review" },
  { id: "done", name: "Done" },
];

export function toProject({ slug, name, color, columns }: ProjectDoc): ProjectInfo {
  return { slug, name, color, columns };
}

export async function findProject(slug: string, user: CurrentUser) {
  const project = await Project.findOne({ slug });
  const team = project && (await Team.findById(project.team));
  const role = team && getRole(team, user.id);
  return role ? { project, team, isOwner: role === "owner" } : null;
}

export async function requireProject(slug: string) {
  const user = await requireUser();
  const found = await findProject(slug, user);
  if (!found) throw new NotFoundError("Project not found");
  return { user, ...found };
}

export async function requireOwnProject(slug: string) {
  const found = await requireProject(slug);
  if (!found.isOwner) throw new ForbiddenError();
  return found;
}

export function cleanColor(value: unknown) {
  return COLORS.find((color) => color.id === value)?.id ?? COLORS[0].id;
}

export function cleanColumns(value: unknown): Column[] {
  if (!Array.isArray(value) || value.length < 2 || value.length > 8) {
    throw new BadRequestError("A board needs 2 to 8 columns");
  }
  const columns = value.map((item) => ({
    id: cleanText(item?.id, "Column", 40),
    name: cleanText(item?.name, "Column name", 40),
  }));
  if (new Set(columns.map((column) => column.id)).size < columns.length) {
    throw new BadRequestError();
  }
  return columns;
}

export async function getProjectList(team: TeamRecord) {
  const [projects, tasks] = await Promise.all([
    Project.find({ team: team._id }).sort({ createdAt: -1 }),
    Task.find({ team: team._id }).select("project doneAt"),
  ]);

  return projects.map((project) => {
    const mine = tasks.filter((task) => String(task.project) === project.id);
    return {
      ...toProject(project),
      total: mine.length,
      done: mine.filter((task) => task.doneAt).length,
    };
  });
}

export type ProjectSummary = Awaited<ReturnType<typeof getProjectList>>[number];
