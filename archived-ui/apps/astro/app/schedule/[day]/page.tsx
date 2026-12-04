import { Schedule } from "@/site/schedule";

export default async function Page({ params }: { params: Promise<{ day: string }> }) {
  return <Schedule day={(await params).day} />;
}
