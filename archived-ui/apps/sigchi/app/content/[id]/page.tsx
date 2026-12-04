import { ContentPage, contentParams } from "@/site/talk";

export const dynamicParams = false;
export const generateStaticParams = contentParams;

export default async function Page({ params }: PageProps<"/content/[id]">) {
  const { id } = await params;
  return <ContentPage id={id} />;
}
