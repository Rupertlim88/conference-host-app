// Home welcomes the visitor and opens every part of the programme.
import { CalendarDays, Layers, Search, Star, Users } from "lucide-react";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { dayDate, programme, sessionsOn } from "./programme";

const TILES = [
  { href: "/program", key: "program", icon: CalendarDays },
  { href: "/streams", key: "streams", icon: Layers },
  { href: "/search", key: "search", icon: Search },
  { href: "/authors", key: "authors", icon: Users },
  { href: "/my-schedule", key: "mySchedule", icon: Star },
] as const;

export async function Home() {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const format = await getFormatter();
  const { conference, sessions, talks, tracks } = programme;
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1>{t("title", { meeting: conference.name })}</h1>
        <p className="max-w-2xl text-sm text-muted">
          {t("intro", { sessions: sessions.length, talks: talks.length, programs: tracks.length })}
        </p>
      </section>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TILES.map(({ href, key, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-32 flex-col items-center justify-center gap-3 rounded-md border border-line bg-white text-center text-sm font-semibold text-brand-dark shadow-sm hover:border-brand hover:no-underline"
            >
              <Icon className="size-8 text-brand" aria-hidden />
              {nav(key)}
            </Link>
          </li>
        ))}
      </ul>
      <section className="space-y-2">
        <h2>{t("byDay")}</h2>
        <ul className="divide-y divide-line rounded-md border border-line">
          {conference.days.map((day) => (
            <li key={day}>
              <Link href={`/program/${day}`} className="flex justify-between px-4 py-3 text-sm">
                <span className="font-semibold">{format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}</span>
                <span className="text-muted">{t("sessionCount", { count: sessionsOn(day).length })}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
