import { apiRoute, readBody } from "@/lib/api-route";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";
import { requireOwnTeam, requireTeam } from "@/lib/teams";
import { cleanText } from "@/lib/validate";
import { Task } from "@/models/Task";
import { User } from "@/models/User";

const MAX_MEMBERS = 50;

async function findUser(request: Request) {
  const { username } = await readBody(request);
  const user = await User.findOne({
    username: cleanText(username, "Username", 40).toLowerCase().replace(/^@/, ""),
  });
  if (!user) throw new NotFoundError("No one has this username");
  return user;
}

export const POST = apiRoute("api", async (request) => {
  const { team } = await requireOwnTeam();
  const invited = await findUser(request);

  if (team.members.some((item) => String(item.user) === invited.id)) {
    throw new ConflictError(`${invited.name} is already in the list`);
  }
  if (team.members.length >= MAX_MEMBERS) {
    throw new BadRequestError(`A team can have ${MAX_MEMBERS} people`);
  }

  team.members.push({ user: invited._id, role: "member", joined: false });
  await team.save();
  return Response.json({ message: "Invited" }, { status: 201 });
});

// The owner removes someone, or a member leaves
export const DELETE = apiRoute("api", async (request) => {
  const { user, team, isOwner } = await requireTeam();
  const removed = await findUser(request);

  if (!isOwner && removed.id !== user.id) throw new ForbiddenError();
  if (isOwner && removed.id === user.id) {
    throw new BadRequestError("The owner cannot leave the team");
  }

  team.members = team.members.filter((item) => String(item.user) !== removed.id);
  await team.save();
  await Task.updateMany({ team: team._id, assignee: removed._id }, { assignee: null });
  return Response.json({ message: "Removed" });
});
