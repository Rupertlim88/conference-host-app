import { notFound } from "next/navigation";

import { talk } from "@/site/programme";
import { TalkPage } from "@/site/talk";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const found = talk((await params).id);
  if (!found) notFound();
  return <TalkPage talk={found} />;
}
