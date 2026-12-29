import { type Model, Schema, type Types, model, models } from "mongoose";
import type { Priority, Subtask } from "@/lib/types";

export type NoteDoc = { user: Types.ObjectId; text: string; at: Date };

export type TaskDoc = {
  team: Types.ObjectId;
  project: Types.ObjectId;
  number: number;
  title: string;
  description: string;
  column: string;
  order: number;
  assignee: Types.ObjectId | null;
  priority: Priority;
  start: string | null;
  due: string | null;
  subtasks: Subtask[];
  blockedBy: number[];
  comments: NoteDoc[];
  history: NoteDoc[];
  doneAt: Date | null;
};

const noteSchema = new Schema<NoteDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const taskSchema = new Schema<TaskDoc>(
  {
    team: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    number: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    column: { type: String, required: true },
    order: { type: Number, required: true },
    assignee: { type: Schema.Types.ObjectId, ref: "User", default: null },
    priority: { type: String, default: "none" },
    // Dates are plain days like "2027-01-15", so time zones never shift them
    start: { type: String, default: null },
    due: { type: String, default: null },
    subtasks: { type: Schema.Types.Mixed, default: () => [] },
    blockedBy: { type: [Number], default: [] },
    comments: { type: [noteSchema], default: [] },
    history: { type: [noteSchema], default: [] },
    doneAt: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ project: 1, number: 1 }, { unique: true });
taskSchema.index({ team: 1, assignee: 1 });

export const Task =
  (models.Task as Model<TaskDoc>) || model<TaskDoc>("Task", taskSchema);
