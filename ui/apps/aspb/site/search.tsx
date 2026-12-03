// The search page finds talks and sessions by any word.
import { getTranslations } from "next-intl/server";

import { PageHeader } from "./frame";
import { search } from "./programme";
import { SessionCard } from "./session";
import { TalkLine } from "./talk";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const t = await getTranslations("search");
  const found = search(query);
  return (
    <>
      <PageHeader crumb={t("crumb")} title={t("title")} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <form action="/search" className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="q" className="sr-only">
            {t("label")}
          </label>
          <input
            id="q"
            name="q"
            defaultValue={query}
            placeholder={t("placeholder")}
            className="flex-1 rounded border border-teal/40 px-4 py-2"
          />
          <button
            type="submit"
            className="rounded bg-orange px-6 py-2 font-bold text-white uppercase"
          >
            {t("button")}
          </button>
        </form>
        {query === "" ? (
          <p className="mt-6">{t("prompt")}</p>
        ) : (
          <>
            <p className="mt-6 font-semibold">
              {t("results", {
                count: found.sessions.length + found.talks.length,
                query,
              })}
            </p>
            {found.sessions.length > 0 && (
              <section className="mt-6">
                <h2 className="text-2xl">{t("sessions")}</h2>
                <ul className="mt-3 space-y-3">
                  {found.sessions.map((session) => (
                    <SessionCard key={session.id} session={session} />
                  ))}
                </ul>
              </section>
            )}
            {found.talks.length > 0 && (
              <section className="mt-6">
                <h2 className="text-2xl">{t("talks")}</h2>
                <ul className="mt-3 space-y-3">
                  {found.talks.map((talk) => (
                    <TalkLine key={talk.id} talk={talk} />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
