import { apiRoute } from "@/lib/api-route";
import { deleteSession } from "@/lib/auth";

export const POST = apiRoute("api", async () => {
  await deleteSession();
  return Response.json({ message: "Logged out" });
});
