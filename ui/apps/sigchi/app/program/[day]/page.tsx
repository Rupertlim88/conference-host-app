import { Program, programParams } from "@/site/schedule";

export const dynamicParams = false;
export const generateStaticParams = programParams;

export default async function Page({ params }: PageProps<"/program/[day]">) {
  const { day } = await params;
  return <Program day={day} />;
}
