// The search page finds presentations and sessions by any word.
import { getTranslations } from "next-intl/server";

import { search } from "./programme";
import { SessionItem } from "./session";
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
      <h1 className="text-2xl">{t("title")}</h1>
      <form action="/search" className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="q" className="sr-only">
          {t("label")}
        </label>
        <input
          id="q"
          name="q"
          defaultValue={query}
          placeholder={t("placeholder")}
          className="flex-1 border border-steel px-3 py-2"
        />
        <button
          type="submit"
          className="bg-steel px-6 py-2 font-bold text-white"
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
            <section className="mt-4">
              <h2 className="bg-steel px-3 py-1.5 text-lg text-black">
                {t("sessions")}
              </h2>
              <ul>
                {found.sessions.map((session) => (
                  <SessionItem key={session.id} session={session} />
                ))}
              </ul>
            </section>
          )}
          {found.talks.length > 0 && (
            <section className="mt-4">
              <h2 className="bg-steel px-3 py-1.5 text-lg text-black">
                {t("talks")}
              </h2>
              <ul>
                {found.talks.map((talk) => (
                  <TalkLine key={talk.id} talk={talk} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
