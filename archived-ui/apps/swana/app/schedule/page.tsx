import { SchedulePage } from "@/site/schedule";

export default async function Page({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  return <SchedulePage day={(await searchParams).day} />;
}
