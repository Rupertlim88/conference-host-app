import { ConferenceView } from "@/views/conference";
import { firstParam, orNotFound, siteFor } from "@/views/guest";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ day?: string | string[] }> };

export default async function ConferencePage({ params, searchParams }: Props) {
  const { id } = await params;
  const day = firstParam((await searchParams).day);
  const site = await siteFor(`/conferences/${encodeURIComponent(id)}${day ? `?day=${encodeURIComponent(day)}` : ""}`);
  return <ConferenceView page={await orNotFound(site.conference(day ? { id, day } : { id }))} />;
}
