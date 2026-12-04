import { MySchedule } from "@/site/my-schedule";
import { timeBlocks } from "@/site/programme";

export default function Page() {
  return <MySchedule blocks={timeBlocks()} />;
}
