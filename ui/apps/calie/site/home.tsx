// The home page introduces the conference and leads to every part of the programme.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { conference, people, sessions, sessionsOn, talks, tracks } from "./programme";
import { noon } from "./schedule";

export async function HomePage() {
  const t = await getTranslations("home");
  const format = await getFormatter();
  const counts = [
    [sessions.length, "sessions"],
    [talks.length, "talks"],
    [tracks.length, "tracks"],
    [people().length, "speakers"],
  ] as const;
  return (
    <div>
      <h2 className="text-3xl font-bold">{t("title", { name: conference.name })}</h2>
      <p className="mt-3 max-w-2xl leading-relaxed">{t("intro")}</p>
      <p className="mt-3 max-w-2xl rounded-lg bg-sun/30 p-3 text-sm">{t("note")}</p>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {counts.map(([n, key]) => (
          <li key={key} className="rounded-xl bg-brand-soft p-4 text-center">
            <span className="block text-3xl font-extrabold">{n}</span>
            <span className="text-sm">{t(key)}</span>
          </li>
        ))}
      </ul>
      <h3 className="mt-10 text-xl font-bold">{t("days")}</h3>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {conference.days.map((d) => (
          <li key={d}>
            <Link href={`/schedule?day=${d}`} className="block rounded-xl border border-brand/15 p-4 hover:border-accent-strong">
              <span className="font-bold">{format.dateTime(noon(d), { weekday: "long", month: "long", day: "numeric" })}</span>
              <span className="block text-sm">{t("daySessions", { count: sessionsOn(d).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h3 className="mt-10 text-xl font-bold">{t("tracks")}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {tracks.map((tr) => (
          <li key={tr.id}>
            <Link href={`/tracks/${tr.id}`} className="inline-block rounded-full bg-accent/30 px-4 py-2 text-sm font-semibold hover:bg-accent">
              {tr.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
