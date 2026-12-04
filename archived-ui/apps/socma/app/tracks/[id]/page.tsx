import { tracks } from "@/site/programme";
import { TrackPage } from "@/site/tracks";

export const generateStaticParams = () => tracks.map((t) => ({ id: t.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <TrackPage id={(await params).id} />;
}
