import { Schedule, scheduleParams } from "@/site/schedule";

export const dynamicParams = false;
export const generateStaticParams = scheduleParams;

export default async function Page({ params }: PageProps<"/schedule/[day]">) {
  const { day } = await params;
  return <Schedule day={day} />;
}
