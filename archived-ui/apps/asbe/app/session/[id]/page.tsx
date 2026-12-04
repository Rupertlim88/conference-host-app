import { sessions } from "@/site/programme";
import { SessionPage } from "@/site/session";

export const generateStaticParams = () => sessions.map((s) => ({ id: s.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <SessionPage id={(await params).id} />;
}
