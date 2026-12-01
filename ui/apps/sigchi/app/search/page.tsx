import { Search } from "@/site/search";

export default async function Page({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams;
  return <Search query={typeof q === "string" ? q : ""} />;
}
