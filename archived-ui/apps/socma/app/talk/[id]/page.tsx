import { talks } from "@/site/programme";
import { TalkPage } from "@/site/talk";

export const generateStaticParams = () => talks.map((t) => ({ id: t.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <TalkPage id={(await params).id} />;
}
