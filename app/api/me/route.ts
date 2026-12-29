import { apiRoute, readBody } from "@/lib/api-route";
import { requireUser } from "@/lib/auth";
import { BadRequestError, ConflictError } from "@/lib/errors";
import { toSlug } from "@/lib/slug";
import { cleanText } from "@/lib/validate";
import { User } from "@/models/User";

export const PATCH = apiRoute("api", async (request) => {
  const user = await requireUser();
  const body = await readBody(request);

  const name = cleanText(body.name, "Name", 60);
  const username = toSlug(cleanText(body.username, "Username", 40));
  if (!username) throw new BadRequestError("Use English letters or numbers");
  if (await User.exists({ username, _id: { $ne: user.id } })) {
    throw new ConflictError("This username is taken");
  }

  await User.updateOne({ _id: user.id }, { name, username });
  return Response.json({ name, username });
});
