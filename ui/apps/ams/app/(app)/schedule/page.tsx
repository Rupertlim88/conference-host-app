import { ScheduleView } from "@/base/my-schedule";
import { serverApi } from "@/shared/server";
import { ChangePoint } from "@/versions/change";

// The guest's stars change between visits, so this page is never cached.
export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const schedule = await (await serverApi()).schedule.get();
  return <ScheduleView schedule={schedule} beforeList={<ChangePoint at="schedule.beforeList" props={{}} />} />;
}
