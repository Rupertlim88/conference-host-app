// Search finds the sessions, presentations and participants whose words hold every word typed.
import { useTranslations } from "next-intl";
import Link from "next/link";

import { search } from "./programme";

export function Search({ query }: { query: string }) {
  const t = useTranslations("search");
  const found = search(query);
  const count = found.sessions.length + found.talks.length + found.people.length;
  return (
    <div>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <form action="/search" className="mt-4 flex max-w-xl gap-2" role="search">
        <label htmlFor="search-q" className="sr-only">
          {t("label")}
        </label>
        <input id="search-q" name="q" defaultValue={query} className="min-w-0 flex-1 rounded border border-line px-3 py-2" />
        <button type="submit" className="rounded bg-band px-4 py-2 font-semibold text-white">
          {t("button")}
        </button>
      </form>
      {!query.trim() && <p className="mt-4 text-muted">{t("prompt")}</p>}
      {query.trim() && <h2 className="mt-6 text-lg font-semibold">{count ? t("results", { query }) : t("none", { query })}</h2>}
      {found.sessions.length > 0 && (
        <section className="mt-4">
          <h3 className="font-semibold text-muted">{t("sessions")}</h3>
          <ul className="mt-1 space-y-1">
            {found.sessions.map((s) => (
              <li key={s.id}>
                <Link href={`/session/${s.id}`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {found.talks.length > 0 && (
        <section className="mt-4">
          <h3 className="font-semibold text-muted">{t("talks")}</h3>
          <ul className="mt-1 space-y-1">
            {found.talks.map((x) => (
              <li key={x.id}>
                <Link href={`/talk/${x.id}`}>{x.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {found.people.length > 0 && (
        <section className="mt-4">
          <h3 className="font-semibold text-muted">{t("people")}</h3>
          <ul className="mt-1 space-y-1">
            {found.people.map((p) => (
              <li key={p.name}>
                {p.name}
                {p.affiliation && <span className="text-muted">, {p.affiliation}</span>}:{" "}
                {p.entries.map((e, i) => (
                  <span key={e.href}>
                    {i > 0 && "; "}
                    <Link href={e.href}>{e.title}</Link>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
