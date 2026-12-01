import { MySchedule } from "@/site/my-schedule";
import { scheduleItems } from "@/site/programme";

export default function Page() {
  return <MySchedule items={scheduleItems()} />;
}
