import { notFound } from "next/navigation";

import { session } from "@/site/programme";
import { SessionPage } from "@/site/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const found = session((await params).id);
  if (!found) notFound();
  return <SessionPage session={found} />;
}
