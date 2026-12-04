import { getFormatter } from "next-intl/server";

import { MySchedule } from "@/site/my-schedule";
import { conference, timeBlocks } from "@/site/programme";
import { noon, timeRange } from "@/site/schedule";

export default async function Page() {
  const format = await getFormatter();
  const days = conference.days.map((day) => ({
    day,
    label: format.dateTime(noon(day), { weekday: "long", month: "long", day: "numeric" }),
    blocks: timeBlocks(day).map((b) => ({
      start: b.start,
      label: timeRange(format, b.start, b.end),
      sessions: b.sessions.map(({ id, title, room }) => ({ id, title, room })),
    })),
  }));
  return <MySchedule days={days} />;
}
