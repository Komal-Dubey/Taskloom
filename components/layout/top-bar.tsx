import Link from "next/link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavLinks } from "@/components/layout/nav-links";
import { SearchBox } from "@/components/layout/search-box";
import { TeamSwitcher } from "@/components/layout/team-switcher";
import { UserMenu } from "@/components/layout/user-menu";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { Person } from "@/lib/types";

type Props = {
  user: Person;
  teams: { id: string; name: string }[];
  openId: string;
};

export function TopBar({ user, teams, openId }: Props) {
  return (
    <header className="sticky top-0 z-20 flex h-15 items-center gap-2 border-b bg-card px-3 sm:px-5 lg:gap-4">
      <MobileMenu />
      <Link href="/work" className="hidden rounded-md sm:block">
        <Logo />
      </Link>
      <TeamSwitcher teams={teams} openId={openId} />
      <div className="hidden lg:block">
        <NavLinks />
      </div>
      <div className="ml-auto flex items-center">
        <SearchBox />
        <ThemeToggle />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
