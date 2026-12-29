import { type Model, Schema, type Types, model, models } from "mongoose";
import type { Column } from "@/lib/types";

export type ProjectDoc = {
  team: Types.ObjectId;
  slug: string;
  name: string;
  color: string;
  columns: Column[];
  taskCount: number;
  createdAt: Date;
};

const projectSchema = new Schema<ProjectDoc>(
  {
    team: { type: Schema.Types.ObjectId, ref: "Team", required: true, index: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    color: { type: String, required: true },
    columns: { type: Schema.Types.Mixed, required: true },
    // Gives every task its number: 1, 2, 3...
    taskCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project =
  (models.Project as Model<ProjectDoc>) ||
  model<ProjectDoc>("Project", projectSchema);
