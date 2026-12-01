// The home page introduces the meeting and leads into its programme.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import {
  conference,
  dayDate,
  sessionsIn,
  sessionsOn,
  talks,
  tracks,
} from "./programme";

export default async function HomePage() {
  const t = await getTranslations("home");
  const format = await getFormatter();
  return (
    <>
      <section className="bg-teal text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <p className="text-sm font-bold tracking-widest uppercase">
            {t("kicker")}
          </p>
          <h1 className="mt-3 text-4xl text-white md:text-6xl">{t("title")}</h1>
          <p className="mt-5 max-w-2xl text-lg">{t("lead")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/agenda/${conference.days[0]}`}
              className="bg-orange px-8 py-4 text-sm font-bold uppercase hover:bg-rust"
            >
              {t("agendaButton")}
            </Link>
            <Link
              href="/program"
              className="border-2 border-white px-8 py-4 text-sm font-bold uppercase hover:bg-white hover:text-teal"
            >
              {t("programButton")}
            </Link>
          </div>
        </div>
      </section>
      <div className="stripes" />
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="text-3xl">{t("glance")}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {conference.days.map((day) => {
            const daySessions = sessionsOn(day);
            const dayTalks = talks.filter((talk) =>
              daySessions.some((s) => s.id === talk.sessionId),
            ).length;
            return (
              <li key={day}>
                <Link
                  href={`/agenda/${day}`}
                  className="block h-full rounded-lg bg-cream p-4 hover:bg-cream/70"
                >
                  <span className="block font-serif text-lg font-bold text-teal">
                    {format.dateTime(dayDate(day), {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                  <span className="mt-2 block text-sm">
                    {t("dayLine", {
                      sessions: daySessions.length,
                      talks: dayTalks,
                    })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-6">
        <h2 className="text-3xl">{t("strands")}</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-4">
          {tracks.map((track) => (
            <li key={track.id}>
              <Link
                href={`/program/${track.id}`}
                className="block h-full rounded-lg border-t-4 border-orange bg-white p-4 shadow-sm hover:shadow"
              >
                <span className="block font-serif text-lg font-bold text-teal">
                  {track.name}
                </span>
                <span className="mt-1 block text-sm">
                  {t("strandLine", { count: sessionsIn(track.id).length })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
