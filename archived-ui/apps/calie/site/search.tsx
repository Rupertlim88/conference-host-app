// Search finds sessions and talks by any word in them.
import { getTranslations } from "next-intl/server";

import { search } from "./programme";
import { SessionList } from "./schedule";
import { TalkItem } from "./session";

export async function SearchPage({ query = "" }: { query?: string }) {
  const t = await getTranslations("search");
  const found = search(query);
  return (
    <div>
      <h2 className="text-3xl font-bold">{t("title")}</h2>
      <form action="/search" className="mt-4 flex gap-2">
        <label htmlFor="q" className="sr-only">
          {t("label")}
        </label>
        <input
          id="q"
          name="q"
          defaultValue={query}
          placeholder={t("placeholder")}
          className="min-w-0 flex-1 rounded-full border border-brand/30 px-4 py-2"
        />
        <button type="submit" className="rounded-full bg-brand px-5 py-2 font-semibold text-white">
          {t("button")}
        </button>
      </form>
      {query.trim() === "" ? (
        <p className="mt-6">{t("hint")}</p>
      ) : (
        <>
          <h3 className="mt-8 mb-3 text-xl font-bold">{t("sessions", { count: found.sessions.length })}</h3>
          {found.sessions.length > 0 && <SessionList sessions={found.sessions} showDay />}
          <h3 className="mt-8 text-xl font-bold">{t("talks", { count: found.talks.length })}</h3>
          <ul className="divide-y divide-brand/10">
            {found.talks.map((talk) => (
              <TalkItem key={talk.id} talk={talk} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
