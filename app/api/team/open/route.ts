import { apiRoute, readBody } from "@/lib/api-route";
import { requireUser } from "@/lib/auth";
import { NotFoundError } from "@/lib/errors";
import { getTeams } from "@/lib/teams";
import { User } from "@/models/User";

export const PUT = apiRoute("api", async (request) => {
  const user = await requireUser();
  const { id } = await readBody(request);

  const team = (await getTeams(user.id)).find((item) => item.id === id);
  if (!team) throw new NotFoundError("Team not found");

  await User.updateOne({ _id: user.id }, { team: team._id });
  return Response.json({ message: "Opened" });
});
