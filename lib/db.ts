import { setServers } from "node:dns";
import mongoose from "mongoose";

// Some home networks cannot look up MongoDB Atlas, so use public DNS while developing
if (process.env.NODE_ENV === "development") setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  const url = process.env.MONGO_URL;
  if (!url) throw new Error("MONGO_URL is missing in .env");

  await mongoose.connect(url, { serverSelectionTimeoutMS: 8000 });
}
