// Home welcomes the visitor and opens every part of the programme.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { dayDate, programme, sessionsOn } from "./programme";

const TILES = [
  { href: "/days", key: "days" },
  { href: "/pathways", key: "pathways" },
  { href: "/faculty", key: "faculty" },
  { href: "/search", key: "search" },
  { href: "/agenda-builder", key: "agenda" },
] as const;

export async function Home() {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const format = await getFormatter();
  const { conference, sessions, talks, tracks } = programme;
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1>{t("title", { meeting: conference.name })}</h1>
        <p className="max-w-3xl text-sm text-muted">
          {t("intro", { sessions: sessions.length, talks: talks.length, pathways: tracks.length })}
        </p>
      </section>
      <ul className="grid grid-cols-1 border border-line bg-white sm:grid-cols-4">
        {conference.days.map((day) => (
          <li key={day}>
            <Link href={`/days/${day}`} className="block px-4 py-4 text-center text-xs uppercase tracking-[0.12em] text-ink hover:bg-teal hover:text-white hover:no-underline">
              {format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}
              <span className="mt-1 block normal-case tracking-normal text-muted">{t("sessionCount", { count: sessionsOn(day).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map(({ href, key }) => (
          <li key={href}>
            <Link href={href} className="block h-full border-t-4 border-teal bg-white p-5 shadow-sm hover:no-underline">
              <span className="text-lg text-brand">{nav(key)}</span>
              <span className="mt-2 block text-sm text-muted">{t(`tiles.${key}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
