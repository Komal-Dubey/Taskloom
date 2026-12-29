"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useToday } from "@/hooks/use-today";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "Same as device", icon: Monitor },
];

export function ThemeChoice() {
  const { theme, setTheme } = useTheme();
  // The saved theme is known only in the browser
  const isBrowser = useToday() !== null;

  return (
    <div role="group" aria-label="Theme" className="flex flex-wrap gap-2">
      {THEMES.map(({ id, label, icon: Icon }) => {
        const active = isBrowser && theme === id;
        return (
          <button
            key={id}
            aria-pressed={active}
            onClick={() => setTheme(id)}
            className={cn(
              "flex h-11 items-center gap-2 rounded-lg border bg-card px-4 font-medium hover:bg-muted",
              active && "border-primary bg-secondary text-secondary-foreground hover:bg-secondary"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
  );
}
