import { siteFor } from "@/views/guest";
import { MatchesView } from "@/views/matches";
import { Shell } from "@/views/shell";

export const metadata = { title: "Matches" };

export default async function MatchesPage() {
  const site = await siteFor("/matches");
  const state = await site.matches();
  return (
    <Shell owner={state.owner} current="matches">
      <MatchesView initial={state} />
    </Shell>
  );
}
