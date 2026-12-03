import { TrackPage } from "../../../site/tracks";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <TrackPage id={(await params).id} />;
}
