import { notFound } from "next/navigation";

import { conference } from "@/site/programme";
import { DaySchedule } from "@/site/schedule";

export default async function Page({ params }: { params: Promise<{ day: string }> }) {
  const { day } = await params;
  if (!conference.days.includes(day)) notFound();
  return <DaySchedule day={day} />;
}
