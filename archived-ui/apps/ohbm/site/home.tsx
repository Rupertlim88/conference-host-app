// Home introduces the meeting and links to every part of the programme.
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { at, conference, sessions, sessionsInTrack, sessionsOn, tracks } from "./programme";

export function HomePage() {
  const t = useTranslations("home");
  const format = useFormatter();
  const keynotes = sessions.filter((s) => s.trackIds.includes("t2"));
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold text-navy">{t("title")}</h1>
        <p className="font-semibold">{t("when", { venue: conference.venue, city: conference.city })}</p>
        <p>{t("intro")}</p>
        <p className="text-sm text-neutral-500">{t("numbers", { sessions: sessions.length, days: conference.days.length, types: tracks.length })}</p>
      </section>
      <section>
        <h2 className="mb-3 bg-band px-3 py-1.5 text-sm font-bold uppercase text-white">{t("days")}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {conference.days.map((day) => (
            <li key={day}>
              <Link href={`/schedule/${day}`} className="block border border-line px-3 py-2 hover:bg-panel">
                {t("dayLink", { day: format.dateTime(at(day, "12:00"), "day"), count: sessionsOn(day).length })}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 bg-band px-3 py-1.5 text-sm font-bold uppercase text-white">{t("keynotes")}</h2>
        <ul className="space-y-1">
          {keynotes.map((s) => (
            <li key={s.id}>
              <Link href={`/sessions/${s.id}`}>{s.title}</Link>{" "}
              <span className="text-sm text-neutral-500">· {format.dateTime(at(s.day, s.start), "short")}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 bg-band px-3 py-1.5 text-sm font-bold uppercase text-white">{t("types")}</h2>
        <ul className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
          {tracks.map((track) => (
            <li key={track.id}>
              <Link href={`/tracks/${track.id}`}>{t("typeLink", { name: track.name, count: sessionsInTrack(track.id).length })}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
