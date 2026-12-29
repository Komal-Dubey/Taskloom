import { apiRoute, readBody } from "@/lib/api-route";
import { requireOwnTeam } from "@/lib/teams";
import { cleanText } from "@/lib/validate";

export const PATCH = apiRoute("api", async (request) => {
  const { team } = await requireOwnTeam();
  const { name } = await readBody(request);

  team.name = cleanText(name, "Team name", 60);
  await team.save();
  return Response.json({ message: "Saved" });
});
