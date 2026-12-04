import { DayPage } from "../../../site/schedule";

export default async function Page({ params }: { params: Promise<{ day: string }> }) {
  return <DayPage day={(await params).day} />;
}
