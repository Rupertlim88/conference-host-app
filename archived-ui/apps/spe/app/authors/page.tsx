import { PeoplePage } from "../../site/people";

export default async function Page({ searchParams }: { searchParams: Promise<{ letter?: string | string[] }> }) {
  const { letter } = await searchParams;
  return <PeoplePage letter={typeof letter === "string" ? letter : ""} />;
}
