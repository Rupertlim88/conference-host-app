import { TalkPage } from "../../../site/talk";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <TalkPage id={(await params).id} />;
}
