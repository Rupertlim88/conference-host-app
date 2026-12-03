import { Topic } from "@/site/topics";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Topic id={(await params).id} />;
}
