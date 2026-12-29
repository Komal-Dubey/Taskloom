import { InviteForm } from "@/components/team/invite-form";
import { RemoveButton } from "@/components/team/remove-button";
import { Avatar } from "@/components/shared/avatar";
import { PageHeader } from "@/components/shared/page-header";
import { getMembers, getPageTeam } from "@/lib/teams";
import { Task } from "@/models/Task";

export const metadata = { title: "Team" };

export default async function TeamPage() {
  const { user, team, isOwner } = await getPageTeam();
  const [members, openTasks] = await Promise.all([
    getMembers(team),
    Task.find({ team: team._id, doneAt: null }).select("assignee"),
  ]);

  const joined = members
    .filter((member) => member.joined)
    .map((member) => ({
      ...member,
      open: openTasks.filter((task) => String(task.assignee) === member.id).length,
    }));
  const invited = members.filter((member) => !member.joined);
  const most = Math.max(1, ...joined.map((member) => member.open));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={team.name}
        subtitle={joined.length === 1 ? "Only you, so far" : `${joined.length} people`}
      />
      {isOwner && <InviteForm />}

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="hidden gap-4 border-b px-5 py-2.5 text-sm font-medium text-muted-foreground sm:flex">
          <span className="flex-1">Member</span>
          <span className="w-56">Open tasks</span>
          <span className="w-28" />
        </div>
        <ul className="divide-y">
          {joined.map((member) => (
            <li
              key={member.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:flex-nowrap sm:px-5"
            >
              <Avatar person={member} className="size-9 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  <span className="truncate">
                    {member.name}
                    {member.id === user.id && " (you)"}
                  </span>
                  {member.role === "owner" && (
                    <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
                      Owner
                    </span>
                  )}
                </p>
                <p className="truncate text-sm text-muted-foreground">@{member.username}</p>
              </div>
              <div className="order-last flex w-full items-center gap-3 sm:order-none sm:w-56">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(member.open / most) * 100}%` }}
                  />
                </div>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  {member.open} <span className="sm:hidden">open</span>
                </span>
              </div>
              <div className="flex justify-end sm:w-28">
                {member.role !== "owner" && (isOwner || member.id === user.id) && (
                  <RemoveButton
                    username={member.username}
                    kind={member.id === user.id ? "leave" : "remove"}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {invited.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="font-semibold">Waiting for an answer</h2>
          <ul className="divide-y rounded-xl border bg-card">
            {invited.map((member) => (
              <li key={member.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <Avatar person={member} />
                <span className="min-w-0 flex-1 truncate">
                  {member.name}{" "}
                  <span className="text-muted-foreground">@{member.username}</span>
                </span>
                {isOwner && <RemoveButton username={member.username} kind="cancel" />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
