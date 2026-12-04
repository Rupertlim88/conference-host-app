// The home page greets the visitor with the meeting's banner, its gold buttons and a tile for each day.

import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";

import { conference, sessions, talks } from "./programme";

const BUTTONS = [
  { href: "/schedule", key: "schedule" },
  { href: "/topics", key: "topics" },
  { href: "/search", key: "papers" },
  { href: "/people", key: "presenters" },
  { href: "/my-schedule", key: "mySchedule" },
] as const;

export function Home() {
  const t = useTranslations("home");
  const format = useFormatter();
  return (
    <div>
      <section className="bg-navy px-4 pt-14 pb-10 text-center text-white">
        <h1 className="text-4xl font-semibold sm:text-6xl">{t("headline")}</h1>
        <p className="mt-6 text-lg font-semibold tracking-[0.3em] text-sun uppercase sm:text-xl">
          {t("when", { edition: conference.edition, dates: conference.dates })}
        </p>
        <p className="mx-auto mt-4 max-w-2xl text-white/90">{t("about", { sessions: sessions.length, talks: talks.length, venue: conference.venue })}</p>
        <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-4">
          {BUTTONS.map(({ href, key }) => (
            <li key={key}>
              <Link href={href} className="block w-40 bg-sun px-3 py-4 text-sm font-bold tracking-widest text-black uppercase shadow hover:bg-sun-dark">
                {t(`buttons.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-4">
        {conference.days.map((d) => (
          <li key={d} className="border border-white">
            <Link href={`/schedule/${d}`} className="block bg-teal px-4 py-6 text-center font-bold tracking-widest text-black uppercase hover:brightness-95">
              {format.dateTime(new Date(`${d}T12:00:00Z`), { weekday: "long", month: "short", day: "numeric" })}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
