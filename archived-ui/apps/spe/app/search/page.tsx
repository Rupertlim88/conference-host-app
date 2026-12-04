import { SearchPage } from "../../site/search";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  return <SearchPage query={typeof q === "string" ? q : ""} />;
}
