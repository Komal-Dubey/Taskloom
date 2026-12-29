import { apiRoute } from "@/lib/api-route";
import { requireUser } from "@/lib/auth";
import { toSlug } from "@/lib/slug";
import { User } from "@/models/User";

// People whose username starts with the search text
export const GET = apiRoute("api", async (request) => {
  const user = await requireUser();
  const search = toSlug(new URL(request.url).searchParams.get("search") ?? "");
  if (search.length < 2) return Response.json([]);

  const users = await User.find({
    username: { $regex: `^${search}` },
    _id: { $ne: user.id },
  }).limit(5);
  return Response.json(users.map(({ name, username }) => ({ name, username })));
});
