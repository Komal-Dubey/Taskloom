import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { HydratedDocument } from "mongoose";
import { type CurrentUser, getUser, requireUser } from "@/lib/auth";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { Person, Role } from "@/lib/types";
import { Team, type TeamDoc } from "@/models/Team";
import { User } from "@/models/User";

export type TeamRecord = HydratedDocument<TeamDoc>;
export type Member = Person & { id: string; role: Role; joined: boolean };

function findMine(userId: string, joined: boolean) {
  return Team.find({ members: { $elemMatch: { user: userId, joined } } }).exec();
}

export const getTeams = cache((userId: string) => findMine(userId, true));
export const getInvites = cache((userId: string) => findMine(userId, false));

// The open team, or the first one if the user was removed from it
export const getTeam = cache(async (user: CurrentUser) => {
  const teams = await getTeams(user.id);
  return teams.find((team) => team.id === user.team) ?? teams[0];
});

export function getRole(team: TeamRecord, userId: string) {
  return team.members.find((item) => String(item.user) === userId && item.joined)?.role;
}

export async function getMembers(team: TeamRecord): Promise<Member[]> {
  const users = await User.find({ _id: { $in: team.members.map((item) => item.user) } });
  return team.members.flatMap(({ user, role, joined }) => {
    const found = users.find((item) => item.id === String(user));
    return found
      ? { id: found.id, name: found.name, username: found.username, role, joined }
      : [];
  });
}

export async function getPeople(team: TeamRecord): Promise<Person[]> {
  const members = await getMembers(team);
  return members
    .filter((member) => member.joined)
    .map(({ name, username }) => ({ name, username }));
}

export async function requireTeam() {
  const user = await requireUser();
  const team = await getTeam(user);
  if (!team) throw new NotFoundError("Team not found");
  return { user, team, isOwner: getRole(team, user.id) === "owner" };
}

export async function requireOwnTeam() {
  const result = await requireTeam();
  if (!result.isOwner) throw new ForbiddenError();
  return result;
}

// Same as requireTeam, for pages: a visitor goes to the login page
export async function getPageTeam() {
  const user = await getUser();
  if (!user) redirect("/login");
  const team = await getTeam(user);
  if (!team) notFound();
  return { user, team, isOwner: getRole(team, user.id) === "owner" };
}
