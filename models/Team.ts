import { type Model, Schema, type Types, model, models } from "mongoose";
import type { Role } from "@/lib/types";

export type MemberDoc = {
  user: Types.ObjectId;
  role: Role;
  joined: boolean;
};

export type TeamDoc = { name: string; members: MemberDoc[] };

const memberSchema = new Schema<MemberDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["owner", "member"], default: "member" },
    // false until the person accepts the invite
    joined: { type: Boolean, default: false },
  },
  { _id: false }
);

const teamSchema = new Schema<TeamDoc>(
  {
    name: { type: String, required: true, trim: true },
    members: { type: [memberSchema], required: true },
  },
  { timestamps: true }
);

teamSchema.index({ "members.user": 1 });

export const Team =
  (models.Team as Model<TeamDoc>) || model<TeamDoc>("Team", teamSchema);
