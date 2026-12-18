import { ConferencesView } from "@/views/conferences";
import { siteFor } from "@/views/guest";

export default async function ConferencesPage() {
  const site = await siteFor("/");
  return <ConferencesView page={await site.conferences()} />;
}
