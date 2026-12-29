import { redirect } from "next/navigation";
import { LoomArt } from "@/components/auth/loom-art";
import { getUser } from "@/lib/auth";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getUser()) redirect("/work");

  return (
    <main className="relative isolate flex flex-1 items-center justify-center bg-(--loom) px-4 py-10">
      <LoomArt />
      {children}
    </main>
  );
}
