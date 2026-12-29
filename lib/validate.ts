import { BadRequestError } from "@/lib/errors";

export function cleanText(value: unknown, label: string, max: number) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) throw new BadRequestError(`${label} is required`);
  if (text.length > max) throw new BadRequestError(`${label} is too long`);
  return text;
}

export function cleanEmail(value: unknown) {
  const email = cleanText(value, "Email", 200).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new BadRequestError("Enter a valid email");
  return email;
}

export function checkNewPassword(value: unknown) {
  if (typeof value !== "string" || value.length < 8) {
    throw new BadRequestError("Password needs at least 8 characters");
  }
  // bcrypt ignores everything after 72 bytes
  if (new TextEncoder().encode(value).length > 72) {
    throw new BadRequestError("Password is too long");
  }
  return value;
}
