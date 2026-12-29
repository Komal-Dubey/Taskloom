import { type Model, Schema, model, models } from "mongoose";

export type RateLimitDoc = { _id: string; count: number; expiresAt: Date };

const rateLimitSchema = new Schema<RateLimitDoc>({
  _id: String,
  count: { type: Number, default: 0 },
  // MongoDB deletes old counters on its own
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const RateLimit =
  (models.RateLimit as Model<RateLimitDoc>) ||
  model<RateLimitDoc>("RateLimit", rateLimitSchema);
