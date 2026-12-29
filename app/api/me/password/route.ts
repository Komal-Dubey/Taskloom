import bcrypt from "bcryptjs";
import { apiRoute, readBody } from "@/lib/api-route";
import { requireUser } from "@/lib/auth";
import { BadRequestError } from "@/lib/errors";
import { checkNewPassword } from "@/lib/validate";
import { User } from "@/models/User";

export const PUT = apiRoute("auth", async (request) => {
  const { id } = await requireUser();
  const body = await readBody(request);
  const next = checkNewPassword(body.next);

  const user = await User.findById(id).select("+password");
  if (!user || !(await bcrypt.compare(String(body.current), user.password))) {
    throw new BadRequestError("Your current password is wrong");
  }

  user.password = await bcrypt.hash(next, 10);
  await user.save();
  return Response.json({ message: "Saved" });
});
