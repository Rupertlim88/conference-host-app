// The search page finds sessions and papers by a word of their title, a presenter or a paper number.

import Link from "next/link";
import { useTranslations } from "next-intl";

import { search, session, tracks } from "./programme";
import { Banner, Breadcrumbs, SessionRow, Table } from "./schedule";

export function SearchPage({ query }: { query: string }) {
  const t = useTranslations("search");
  const found = search(query);
  return (
    <div>
      <Banner title={t("title")} />
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Breadcrumbs trail={[{ label: t("title") }]} />
        <h1 className="text-3xl text-navy sm:text-4xl">{t("title")}</h1>
        <form action="/search" role="search" className="mt-5 flex max-w-xl items-center justify-end gap-2">
          <label className="flex flex-1 items-center gap-2">
            <span>{t("label")}</span>
            <input name="q" defaultValue={query} className="w-full border border-gray-400 px-2 py-1.5" />
          </label>
          <button type="submit" className="rounded-full bg-sun px-5 py-1.5 font-semibold hover:bg-sun-dark">
            {t("button")}
          </button>
        </form>
        {query.trim() === "" ? (
          <section className="mt-8">
            <p>{t("empty")}</p>
            <h2 className="mt-5 font-semibold">{t("browse")}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {tracks.map((tr) => (
                <li key={tr.id}>
                  <Link href={`/topics/${tr.id}`} className="block rounded-full bg-sky px-3 py-1 text-sm text-navy hover:bg-sun">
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
              <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
                {found.talks.map((talk) => (
                  <li key={talk.id} className="py-3">
                    <Link href={`/talk/${talk.id}`} className="font-semibold text-brand hover:underline">
                      {talk.number ? `${talk.number} | ${talk.title}` : talk.title}
                    </Link>
                    <p className="text-sm text-gray-600">
                      {talk.presenter} · {session(talk.sessionId)?.code}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {found.sessions.length > 0 && (
              <div className="mt-6">
                <Table>
                  {found.sessions.map((s) => (
                    <SessionRow key={s.id} session={s} withDay />
                  ))}
                </Table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
