import { connectDB } from "@/lib/db";
import { TooManyRequestsError } from "@/lib/errors";
import { RateLimit } from "@/models/RateLimit";

// perIp: requests from one visitor. global: requests from everyone together.
const LIMITS = {
  api: { perIp: 200, global: 5000, seconds: 60 },
  auth: { perIp: 10, global: 500, seconds: 15 * 60 },
};

export type LimitName = keyof typeof LIMITS;

function getIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  return forwarded || "unknown";
}

async function checkLimit(key: string, max: number, seconds: number) {
  const now = Date.now();
  const windowMs = seconds * 1000;
  const start = Math.floor(now / windowMs);
  const expiresAt = new Date((start + 1) * windowMs);

  const { count } = await RateLimit.findOneAndUpdate(
    { _id: `${key}:${start}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, returnDocument: "after" }
  );
  if (count > max) {
    throw new TooManyRequestsError(Math.ceil((expiresAt.getTime() - now) / 1000));
  }
}

export async function rateLimit(request: Request, name: LimitName) {
  const { perIp, global, seconds } = LIMITS[name];
  await connectDB();

  // The IP goes first, so a blocked visitor does not use up the global limit
  await checkLimit(`${name}:ip:${getIp(request)}`, perIp, seconds);
  await checkLimit(`${name}:global`, global, seconds);
}
