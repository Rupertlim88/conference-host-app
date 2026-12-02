import { SearchPage } from "@/site/search";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <SearchPage query={(await searchParams).q} />;
}
