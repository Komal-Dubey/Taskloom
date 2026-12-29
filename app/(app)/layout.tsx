import { TopBar } from "@/components/layout/top-bar";
import { InviteBanner } from "@/components/team/invite-banner";
import { getInvites, getPageTeam, getTeams } from "@/lib/teams";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, team } = await getPageTeam();
  const [teams, invites] = await Promise.all([getTeams(user.id), getInvites(user.id)]);

  return (
    <>
      <TopBar
        user={{ name: user.name, username: user.username }}
        teams={teams.map(({ id, name }) => ({ id, name }))}
        openId={team.id}
      />
      {invites.map((invite) => (
        <InviteBanner key={invite.id} id={invite.id} name={invite.name} />
      ))}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {children}
      </main>
    </>
  );
}
