"use client";

import { Button } from "@/components/ui/button";
import { Empty } from "@/components/shared/empty";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Empty title="This page did not load" text="Check your internet, then try again.">
      <Button onClick={reset}>Try again</Button>
    </Empty>
  );
}
