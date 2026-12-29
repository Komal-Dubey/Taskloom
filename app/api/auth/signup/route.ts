import bcrypt from "bcryptjs";
import { apiRoute, readBody } from "@/lib/api-route";
import { createSession } from "@/lib/auth";
import { ConflictError } from "@/lib/errors";
import { createUnique } from "@/lib/unique";
import { checkNewPassword, cleanEmail, cleanText } from "@/lib/validate";
import { Team } from "@/models/Team";
import { User } from "@/models/User";

export const POST = apiRoute("auth", async (request) => {
  const body = await readBody(request);
  const name = cleanText(body.name, "Name", 60);
  const email = cleanEmail(body.email);
  const password = checkNewPassword(body.password);

  if (await User.exists({ email })) {
    throw new ConflictError("This email already has an account. Log in instead.");
  }

  const user = await User.create({
    name,
    email,
    username: await createUnique(User, "username", name, "user"),
    password: await bcrypt.hash(password, 10),
  });
  const team = await Team.create({
    name: `${name.split(" ")[0]}'s team`,
    members: [{ user: user._id, role: "owner", joined: true }],
  });
  user.team = team._id;
  await user.save();

  await createSession(user.id);
  return Response.json({ username: user.username }, { status: 201 });
});
