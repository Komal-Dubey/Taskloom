"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

type Props = {
  title: string;
  text: string;
  url: string;
  method: "patch" | "put";
  clearAfter?: boolean;
  children: React.ReactNode;
};

export function SettingsForm({ title, text, url, method, clearAfter, children }: Props) {
  const router = useRouter();
  const { busy, run } = useAction();

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    run(async () => {
      await api[method](url, Object.fromEntries(new FormData(form)));
      toast.success("Saved");
      if (clearAfter) form.reset();
      router.refresh();
    });
  }

  return (
    <SettingsSection title={title} text={text}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {children}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving..." : "Save"}
        </Button>
      </form>
    </SettingsSection>
  );
}

type SectionProps = { title: string; text: string; children: React.ReactNode };

export function SettingsSection({ title, text, children }: SectionProps) {
  return (
    <section className="grid gap-4 border-t py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
      {children}
    </section>
  );
}
