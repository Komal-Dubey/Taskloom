"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlignLeft, CircleCheck, FolderKanban, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/work", label: "My work", icon: CircleCheck },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/loom", label: "Loom", icon: AlignLeft },
  { href: "/team", label: "Team", icon: Users },
];

type Props = { vertical?: boolean; onNavigate?: () => void };

export function NavLinks({ vertical, onNavigate }: Props) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex gap-1", vertical && "flex-col")}>
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
              vertical ? "h-11" : "h-9",
              active && "bg-secondary text-secondary-foreground hover:bg-secondary"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
