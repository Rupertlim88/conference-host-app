import { TrackPage, trackParams } from "@/site/tracks";

export const dynamicParams = false;
export const generateStaticParams = trackParams;

export default async function Page({ params }: PageProps<"/tracks/[id]">) {
  const { id } = await params;
  return <TrackPage id={id} />;
}
