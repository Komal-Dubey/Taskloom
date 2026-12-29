import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">This page is not here</h1>
      <p className="text-muted-foreground">
        It was deleted, or it belongs to a team you are not in.
      </p>
      <Button asChild>
        <Link href="/work">Go to my work</Link>
      </Button>
    </main>
  );
}
