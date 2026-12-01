import { notFound } from "next/navigation";

import { groupOf } from "@/site/programme";
import { GroupPage } from "@/site/tracks";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!groupOf("registration", id)) notFound();
  return <GroupPage grouping="registration" id={id} />;
}
