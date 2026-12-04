// Search finds sessions and talks by any word in their codes, titles, rooms, speakers or institutions.
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { at, search, sessionById } from "./programme";

export function SearchPage({ query = "" }: { query?: string }) {
  const t = useTranslations("search");
  const format = useFormatter();
  const found = search(query);
  const asked = query.trim() !== "";
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-indigo-brand sm:text-4xl">{t("title")}</h1>
      <form action="/search" className="flex gap-2">
        <label htmlFor="q" className="sr-only">
          {t("label")}
        </label>
        <input id="q" name="q" defaultValue={query} placeholder={t("placeholder")} className="min-w-0 flex-1 border border-line px-3 py-2" />
        <button type="submit" className="bg-indigo-brand px-4 py-2 font-bold uppercase text-white">
          {t("go")}
        </button>
      </form>
      {!asked && <p className="text-sm text-neutral-500">{t("hint")}</p>}
      {asked && found.sessions.length + found.talks.length === 0 && <p>{t("none", { query })}</p>}
      {found.sessions.length > 0 && (
        <section>
          <h2 className="mb-2 border-b-3 border-coral pb-1 text-xl font-bold text-indigo-brand">{t("sessions", { count: found.sessions.length })}</h2>
          <ul className="divide-y divide-line">
            {found.sessions.map((s) => (
              <li key={s.id} className="py-2">
                <Link href={`/sessions/${s.id}`}>{s.code ? `${s.code} ${s.title}` : s.title}</Link>
                <p className="text-sm text-neutral-500">
                  {s.type} · {format.dateTime(at(s.day, s.start), "short")} · {format.dateTime(at(s.day, s.start), "time")} · {s.room}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {found.talks.length > 0 && (
        <section>
          <h2 className="mb-2 border-b-3 border-coral pb-1 text-xl font-bold text-indigo-brand">{t("talks", { count: found.talks.length })}</h2>
          <ul className="divide-y divide-line">
            {found.talks.map((talk) => (
              <li key={talk.id} className="py-2">
                <Link href={`/talks/${talk.id}`}>{talk.title}</Link>
                <p className="text-sm text-neutral-500">
                  {talk.authors.join(", ")} · {sessionById(talk.sessionId)?.title}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
