import { apiRoute, readBody } from "@/lib/api-route";
import { requireUser } from "@/lib/auth";
import { cleanText } from "@/lib/validate";
import { Team } from "@/models/Team";
import { User } from "@/models/User";

export const POST = apiRoute("api", async (request) => {
  const user = await requireUser();
  const { name } = await readBody(request);

  const team = await Team.create({
    name: cleanText(name, "Team name", 60),
    members: [{ user: user.id, role: "owner", joined: true }],
  });
  await User.updateOne({ _id: user.id }, { team: team._id });
  return Response.json({ message: "Created" }, { status: 201 });
});
