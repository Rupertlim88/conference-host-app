import { CalendarView } from "@/views/calendar";
import { firstParam, orNotFound, siteFor } from "@/views/guest";

export const metadata = { title: "Meeting Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ day?: string | string[] }> }) {
  const day = firstParam((await searchParams).day);
  const site = await siteFor(day ? `/calendar?day=${encodeURIComponent(day)}` : "/calendar");
  return <CalendarView page={await orNotFound(site.calendar(day ? { day } : {}))} />;
}
