import { MySchedule } from "../../site/my-schedule";
import { programme } from "../../site/programme";

export default function Page() {
  const sessions = programme.sessions.map(({ id, title, day, start, end, room }) => ({ id, title, day, start, end, room }));
  return <MySchedule days={programme.conference.days} sessions={sessions} />;
}
