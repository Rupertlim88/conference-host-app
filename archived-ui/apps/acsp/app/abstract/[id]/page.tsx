import { AbstractPage, abstractParams } from "@/site/talk";

export const dynamicParams = false;
export const generateStaticParams = abstractParams;

export default async function Page({ params }: PageProps<"/abstract/[id]">) {
  const { id } = await params;
  return <AbstractPage id={id} />;
}
