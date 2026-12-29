import { useSearchParams } from "next/navigation";

// Keeps small screen state in the URL, so a refresh or a shared link opens the same thing
export function useUrlParam(name: string) {
  const value = useSearchParams().get(name);

  function setValue(next: string | null) {
    const params = new URLSearchParams(window.location.search);
    if (next) params.set(name, next);
    else params.delete(name);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  return [value, setValue] as const;
}
