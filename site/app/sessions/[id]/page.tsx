import { orNotFound, siteFor } from "@/views/guest";
import { SessionView } from "@/views/session";

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const site = await siteFor(`/sessions/${encodeURIComponent(id)}`);
  return <SessionView page={await orNotFound(site.session({ id }))} />;
}
