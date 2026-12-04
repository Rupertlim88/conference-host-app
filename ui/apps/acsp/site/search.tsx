// Search finds sessions, presentations and people by any words.

import { Search as SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

import { search, talk } from "./programme";
import { SessionRow } from "./schedule";
import { PresentationCard } from "./talk";

export function Search({ query }: { query: string }) {
  const t = useTranslations("search");
  const found = search(query);
  const none = query.trim() !== "" && found.sessions.length + found.talks.length + found.people.length === 0;
  return (
    <>
      <h1 className="text-2xl font-bold text-band">{t("title")}</h1>
      <form action="/search" role="search" className="mt-4 flex gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3">
          <SearchIcon className="size-4 text-muted" aria-hidden />
          <span className="sr-only">{t("label")}</span>
          <input name="q" defaultValue={query} placeholder={t("placeholder")} className="w-full py-2 text-sm outline-none" />
        </label>
        <button type="submit" className="rounded-lg bg-accent px-4 text-sm font-semibold text-white">
          {t("button")}
        </button>
      </form>
      {query.trim() === "" && <p className="mt-4 text-sm text-muted">{t("hint")}</p>}
      {none && <p className="mt-6 rounded-lg border border-line bg-white p-6 text-sm text-muted">{t("none")}</p>}
      {found.sessions.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold">{t("sessions", { count: found.sessions.length })}</h2>
          <ul className="divide-y divide-line rounded-lg bg-white shadow-sm">
            {found.sessions.map((s) => (
              <li key={s.id}>
                <SessionRow session={s} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {found.talks.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold">{t("contents", { count: found.talks.length })}</h2>
          <ul className="space-y-2">
            {found.talks.map((item) => (
              <li key={item.id}>
                <PresentationCard item={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {found.people.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold">{t("people", { count: found.people.length })}</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-white">
            {found.people.map((p) => (
              <li key={p.name} className="p-3 text-sm">
                <p className="font-medium">{p.name}</p>
                {p.talkIds.map((id) => (
                  <Link key={id} href={`/abstract/${id}`} className="block text-accent hover:underline">
                    {talk(id)?.title}
                  </Link>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
