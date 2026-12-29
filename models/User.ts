import { type Model, Schema, type Types, model, models } from "mongoose";

export type UserDoc = {
  name: string;
  username: string;
  email: string;
  password: string;
  team: Types.ObjectId | null;
};

const userSchema = new Schema<UserDoc>(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    // The team that is open right now
    team: { type: Schema.Types.ObjectId, ref: "Team", default: null },
  },
  { timestamps: true }
);

export const User =
  (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
