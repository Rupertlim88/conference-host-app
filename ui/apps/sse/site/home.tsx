// The home page introduces the meeting and leads into its program.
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
import { DayTabs } from "./schedule";

export default async function HomePage() {
  const t = await getTranslations("home");
  const format = await getFormatter();
  return (
    <>
      <h1 className="text-2xl">{t("title")}</h1>
      <p className="mt-2 max-w-3xl">{t("lead")}</p>
      <h2 className="mt-6 text-lg">{t("days")}</h2>
      <div className="mt-2">
        <DayTabs />
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {conference.days.map((day) => {
          const own = sessionsOn(day);
          const count = talks.filter((talk) =>
            own.some((s) => s.id === talk.sessionId),
          ).length;
          return (
            <li key={day}>
              <Link
                href={`/day/${day}`}
                className="block h-full border-l-4 border-lime bg-page/40 p-3 hover:bg-page"
              >
                <span className="block font-bold text-steel-dark">
                  {format.dateTime(dayDate(day), {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="mt-1 block text-sm">
                  {t("dayLine", { sessions: own.length, talks: count })}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-8 text-lg">{t("types")}</h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {tracks.map((track) => (
          <li key={track.id}>
            <Link
              href={`/types/${track.id}`}
              className="block bg-steel px-3 py-1.5 text-sm text-white hover:bg-steel-dark"
            >
              {track.name} ·{" "}
              {t("typeLine", { count: sessionsIn(track.id).length })}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
