// Search finds sessions and presentations by words in their titles or their speakers' names.
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { search, session as findSession } from "./programme";

export async function SearchPage({ query }: { query: string }) {
  const t = await getTranslations("search");
  const found = search(query);
  return (
    <div className="space-y-4">
      <h1>{t("title")}</h1>
      <form action="/search" className="flex gap-2">
        <input
          name="q"
          defaultValue={query}
          aria-label={t("label")}
          placeholder={t("placeholder")}
          className="min-w-0 flex-1 rounded border border-line px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded bg-coral px-4 py-2 text-sm font-semibold text-white">
          {t("submit")}
        </button>
      </form>
      {query.trim() === "" ? (
        <p className="text-sm text-muted">{t("hint")}</p>
      ) : (
        <>
          <p className="text-sm text-muted">{t("count", { sessions: found.sessions.length, talks: found.talks.length })}</p>
          {found.sessions.length > 0 && (
            <section>
              <h2>{t("sessions")}</h2>
              <ul className="divide-y divide-line">
                {found.sessions.map((s) => (
                  <li key={s.id} className="py-2">
                    <Link href={`/sessions/${s.id}`}>{s.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {found.talks.length > 0 && (
            <section>
              <h2>{t("talks")}</h2>
              <ul className="divide-y divide-line">
                {found.talks.map((talk) => (
                  <li key={talk.id} className="py-2">
                    <Link href={`/presentations/${talk.id}`}>{talk.title}</Link>
                    <p className="text-xs text-muted">{findSession(talk.sessionId)?.title}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
