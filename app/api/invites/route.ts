import { apiRoute, readBody } from "@/lib/api-route";
import { requireUser } from "@/lib/auth";
import { NotFoundError } from "@/lib/errors";
import { getInvites } from "@/lib/teams";
import { User } from "@/models/User";

export const POST = apiRoute("api", async (request) => {
  const user = await requireUser();
  const { id, accept } = await readBody(request);

  const team = (await getInvites(user.id)).find((item) => item.id === id);
  if (!team) throw new NotFoundError("This invite was removed");

  if (accept === true) {
    team.members.find((item) => String(item.user) === user.id)!.joined = true;
    await User.updateOne({ _id: user.id }, { team: team._id });
  } else {
    team.members = team.members.filter((item) => String(item.user) !== user.id);
  }
  await team.save();
  return Response.json({ message: "Saved" });
});
