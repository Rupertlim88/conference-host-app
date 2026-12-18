import { orNotFound, siteFor } from "@/views/guest";
import { TalkView } from "@/views/talk";

export default async function TalkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const site = await siteFor(`/talks/${encodeURIComponent(id)}`);
  return <TalkView page={await orNotFound(site.talk({ id }))} />;
}
