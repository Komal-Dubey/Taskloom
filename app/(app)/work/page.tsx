import { WorkView } from "@/components/work/work-view";
import { getPageTeam } from "@/lib/teams";
import { getWork } from "@/lib/work";

export const metadata = { title: "My work" };

export default async function WorkPage() {
  const { user, team } = await getPageTeam();
  return <WorkView items={await getWork(user, team)} />;
}
