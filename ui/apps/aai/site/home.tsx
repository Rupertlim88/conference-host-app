// Home introduces the meeting and links to every part of the program.
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { at, conference, sessions, sessionsInTrack, sessionsOn, talks, tracks } from "./programme";
import { SessionCard } from "./schedule";

export function HomePage() {
  const t = useTranslations("home");
  const format = useFormatter();
  const major = sessions.filter((s) => s.trackIds.includes("t1"));
  return (
    <div className="space-y-10">
      <section className="space-y-3 bg-ink px-6 py-10 text-center text-white">
        <h1 className="text-3xl font-black tracking-tight break-words sm:text-5xl">{t("title")}</h1>
        <p className="text-lg">{t("subtitle")}</p>
        <p className="font-bold">{t("when", { venue: conference.venue, city: conference.city })}</p>
        <Link href="/schedule" className="mt-3 inline-block bg-indigo-brand px-6 py-3 font-bold uppercase text-white no-underline shadow-[0_0_14px_var(--color-glow)]">
          {t("cta")}
        </Link>
      </section>
      <section className="space-y-2">
        <p>{t("intro")}</p>
        <p className="text-sm text-neutral-500">{t("numbers", { sessions: sessions.length, talks: talks.length, days: conference.days.length })}</p>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-bold text-indigo-brand">{t("days")}</h2>
        <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {conference.days.map((day) => (
            <li key={day}>
              <Link href={`/schedule/${day}`} className="block h-full border border-line p-4 no-underline hover:bg-panel">
                <span className="block font-bold">{format.dateTime(at(day, "12:00"), "day")}</span>
                <span className="block text-sm text-neutral-500">{t("dayCount", { count: sessionsOn(day).length })}</span>
                {conference.dayThemes[day] && <span className="mt-1 block text-sm text-neutral-700">{conference.dayThemes[day]}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-bold text-indigo-brand">{t("types")}</h2>
        <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((track) => (
            <li key={track.id}>
              <Link href={`/tracks/${track.id}`}>{t("typeLink", { name: track.name, count: sessionsInTrack(track.id).length })}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-bold text-indigo-brand">{t("major")}</h2>
        <ul className="space-y-3">
          {major.map((s) => (
            <SessionCard key={s.id} session={s} showDay />
          ))}
        </ul>
      </section>
    </div>
  );
}
