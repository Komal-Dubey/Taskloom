import { useTransition } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/api";

export function useAction() {
  const [busy, startTransition] = useTransition();

  function run(action: () => Promise<void>) {
    startTransition(async () => {
      try {
        await action();
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    });
  }

  return { busy, run };
}
