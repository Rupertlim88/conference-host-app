import { MySchedule } from "@/site/my-schedule";
import { sessions, timeBlocks, typeName } from "@/site/programme";

export default function Page() {
  const list = sessions.map(({ id, title, day, start, end, room, type }) => ({ id, title, day, start, end, room, type: typeName(type) }));
  return <MySchedule sessions={list} blocks={timeBlocks().map((b) => b.start)} />;
}
