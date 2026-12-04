// The search page finds sessions and abstracts by a word of their title, a speaker or an abstract number.

import Link from "next/link";
import { useTranslations } from "next-intl";

import { search, session, tracks } from "./programme";
import { Breadcrumbs, SessionList } from "./schedule";

export function SearchPage({ query }: { query: string }) {
  const t = useTranslations("search");
  const found = search(query);
  return (
    <div>
      <Breadcrumbs trail={[{ label: t("title") }]} />
      <h1 className="text-3xl font-black uppercase sm:text-4xl">{t("title")}</h1>
      <form action="/search" role="search" className="mt-5 flex max-w-2xl gap-3">
        <label className="flex-1">
          <span className="sr-only">{t("label")}</span>
          <input name="q" defaultValue={query} placeholder={t("placeholder")} className="w-full border-2 border-black px-3 py-2" />
        </label>
        <button type="submit" className="bg-accent px-6 py-2 font-bold text-white uppercase">
          {t("button")}
        </button>
      </form>
      {query.trim() === "" ? (
        <section className="mt-8">
          <p>{t("empty")}</p>
          <h2 className="mt-5 font-bold">{t("browse")}</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {tracks.map((tr) => (
              <li key={tr.id}>
                <Link href={`/tracks/${tr.id}`} className="block rounded border border-link px-2.5 py-1 text-sm text-link">
                  {tr.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          <p className="mt-6 font-semibold">{t("results", { query, talks: found.talks.length, sessions: found.sessions.length })}</p>
          {found.talks.length > 0 && (
            <section className="mt-6">
              <h2 className="text-xl font-bold">{t("abstracts")}</h2>
              <ul className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
                {found.talks.slice(0, 100).map((talk) => (
                  <li key={talk.id} className="py-3">
                    <Link href={`/talk/${talk.id}`} className="font-semibold text-link underline">
                      {talk.number ? `${talk.number} - ${talk.title}` : talk.title}
                    </Link>
                    <p className="text-sm">{session(talk.sessionId)?.title}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {found.sessions.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-bold">{t("sessions")}</h2>
              <div className="mt-3 overflow-hidden rounded-lg">
                <SessionList list={found.sessions.slice(0, 50)} />
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
