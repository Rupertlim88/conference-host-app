import { SessionType, typeParams } from "@/site/tracks";

export const dynamicParams = false;
export const generateStaticParams = typeParams;

export default async function Page({ params }: PageProps<"/types/[id]">) {
  const { id } = await params;
  return <SessionType id={id} />;
}
