"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type Item = { label: string; hint: string; href: string };

const PAGES: Item[] = [
  { label: "My work", hint: "Page", href: "/work" },
  { label: "Projects", hint: "Page", href: "/projects" },
  { label: "Loom", hint: "Page", href: "/loom" },
  { label: "Team", hint: "Page", href: "/team" },
  { label: "Settings", hint: "Page", href: "/settings" },
];

export function SearchBox() {
  const router = useRouter();
  const { run } = useAction();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(PAGES);
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  const search = text.trim().toLowerCase();
  const results = items
    .filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(search))
    .slice(0, 8);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("open-search")?.click();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function openBox() {
    setText("");
    setActive(0);
    setOpen(true);
    run(async () => {
      const { data } = await api.get<Item[]>("/search");
      setItems([...PAGES, ...data]);
    });
  }

  function goTo(item: Item) {
    setOpen(false);
    router.push(item.href);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length > 0) {
      event.preventDefault();
      setActive((active + step + results.length) % results.length);
    }
    if (event.key === "Enter" && results[active]) goTo(results[active]);
  }

  return (
    <>
      <Button
        id="open-search"
        variant="ghost"
        className="px-3 text-muted-foreground"
        aria-label="Search"
        onClick={openBox}
      >
        <Search />
        <span className="hidden xl:inline">Search</span>
        <kbd className="hidden rounded border px-1.5 text-xs xl:inline">Ctrl K</kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-24 translate-y-0 gap-2 p-2" showCloseButton={false}>
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">
            Find a page, project or task
          </DialogDescription>
          <Input
            value={text}
            className="h-12"
            placeholder="Find a page, project or task"
            aria-label="Search"
            onKeyDown={handleKeyDown}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
            }}
          />
          <ul>
            {results.map((item, index) => (
              <li key={item.href}>
                <button
                  onClick={() => goTo(item)}
                  onMouseEnter={() => setActive(index)}
                  className={cn(
                    "flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left",
                    index === active && "bg-muted"
                  )}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{item.hint}</span>
                </button>
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p className="p-3 text-muted-foreground">Nothing matches this</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
