import { BadRequestError, toErrorResponse } from "@/lib/errors";
import { type LimitName, rateLimit } from "@/lib/rate-limit";

type Handler<Params> = (request: Request, params: Params) => Promise<Response>;

// Every API route goes through here: rate limit first, then one place for errors
export function apiRoute<Params>(limit: LimitName, handler: Handler<Params>) {
  return async (request: Request, context: { params: Promise<Params> }) => {
    try {
      await rateLimit(request, limit);
      return await handler(request, await context.params);
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}

export async function readBody(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body !== "object" || !body) throw new BadRequestError();
  return body;
}
