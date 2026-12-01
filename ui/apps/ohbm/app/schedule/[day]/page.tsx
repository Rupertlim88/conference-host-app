import { SchedulePage } from "@/site/schedule";

export default async function Page({ params }: { params: Promise<{ day: string }> }) {
  return <SchedulePage day={(await params).day} />;
}
