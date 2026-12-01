import { Search } from "@/site/search";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  return <Search query={typeof q === "string" ? q : ""} />;
}
