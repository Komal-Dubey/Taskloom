import bcrypt from "bcryptjs";
import { apiRoute, readBody } from "@/lib/api-route";
import { createSession } from "@/lib/auth";
import { UnauthorizedError } from "@/lib/errors";
import { cleanText } from "@/lib/validate";
import { User } from "@/models/User";

export const POST = apiRoute("auth", async (request) => {
  const body = await readBody(request);
  const login = cleanText(body.login, "Email or username", 200).toLowerCase();
  const password = String(body.password ?? "");

  const user = await User.findOne({
    [login.includes("@") ? "email" : "username"]: login,
  }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new UnauthorizedError("Email, username or password is wrong");
  }

  await createSession(user.id);
  return Response.json({ message: "Logged in" });
});
