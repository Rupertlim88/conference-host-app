// The Abstract Library lists every abstract in the demo as a card, and searches sessions and talks by title or name.
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { programme, search, type Talk } from "./programme";

function Card({ talk }: { talk: Talk }) {
  return (
    <li className="rounded-lg border border-line p-5">
      <Link href={`/abstracts/${talk.id}`} className="text-lg font-semibold leading-snug">
        {talk.title}
      </Link>
      {talk.code && (
        <p className="mt-2 text-sm font-semibold">
          <span className="mr-2 text-mint">#</span>
          {talk.code}
        </p>
      )}
      <p className="mt-2 line-clamp-3 text-sm text-muted">{talk.abstract}</p>
      {talk.topic && <p className="mt-2 inline-block rounded-full bg-wash px-3 py-1 text-xs text-plum">{talk.topic}</p>}
    </li>
  );
}

export async function SearchPage({ query }: { query: string }) {
  const t = await getTranslations("library");
  const found = search(query, 200);
  const cards = query.trim() === "" ? programme.talks.filter((talk) => talk.abstract) : found.talks;
  return (
    <>
      <section className="bg-plum px-4 py-10 text-white">
        <div className="mx-auto max-w-4xl space-y-4">
          <h1 className="text-center text-3xl font-bold text-white sm:text-4xl">{t("title")}</h1>
          <form action="/library" className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="q">
              {t("label")}
            </label>
            <input id="q" name="q" defaultValue={query} placeholder={t("placeholder")} className="min-w-0 flex-1 rounded bg-white px-3 py-2 text-sm text-ink" />
            <button type="submit" className="rounded bg-amber px-5 py-2 text-sm font-semibold text-plum-dark">
              {t("submit")}
            </button>
          </form>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <p className="text-sm text-muted">
          {query.trim() === "" ? t("all", { count: cards.length }) : t("count", { sessions: found.sessions.length, talks: found.talks.length })}
        </p>
        {found.sessions.length > 0 && (
          <section>
            <h2 className="border-b-2 border-amber pb-2">{t("sessions")}</h2>
            <ul className="divide-y divide-line">
              {found.sessions.map((s) => (
                <li key={s.id} className="py-2">
                  <Link href={`/sessions/${s.id}`}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((talk) => (
            <Card key={talk.id} talk={talk} />
          ))}
        </ul>
      </div>
    </>
  );
}
