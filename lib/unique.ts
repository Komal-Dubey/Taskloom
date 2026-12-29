import type { Model } from "mongoose";
import { toSlug } from "@/lib/slug";

// "Rahul Sharma" becomes rahul-sharma, then rahul-sharma-2 if it is taken
export async function createUnique<Doc>(
  collection: Model<Doc>,
  field: string,
  text: string,
  fallback: string
) {
  const base = toSlug(text).slice(0, 30).replace(/-$/, "") || fallback;
  const taken: unknown[] = await collection.distinct(field, {
    [field]: { $regex: `^${base}(-[0-9]+)?$` },
  });

  let result = base;
  for (let count = 2; taken.includes(result); count++) {
    result = `${base}-${count}`;
  }
  return result;
}
