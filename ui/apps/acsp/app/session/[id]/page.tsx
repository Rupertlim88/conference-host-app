import { SessionPage, sessionParams } from "@/site/session";

export const dynamicParams = false;
export const generateStaticParams = sessionParams;

export default async function Page({ params }: PageProps<"/session/[id]">) {
  const { id } = await params;
  return <SessionPage id={id} />;
}
