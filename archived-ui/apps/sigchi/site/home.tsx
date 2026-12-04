// Home introduces the conference and leads to every part of the program; a missing page leads back to it.

import { CalendarCheck, CalendarDays, Layers, Search, Users } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { conference, sessionsIn, sessionsOn, tracks } from "./programme";

const QUICK = [
  { href: "/program", key: "program", Icon: CalendarDays },
  { href: "/types", key: "types", Icon: Layers },
  { href: "/people", key: "people", Icon: Users },
  { href: "/search", key: "search", Icon: Search },
  { href: "/my-schedule", key: "mySchedule", Icon: CalendarCheck },
] as const;

export function Home() {
  const t = useTranslations("home");
  const nav = useTranslations("nav");
  const format = useFormatter();
  return (
    <>
      <section className="rounded-xl border border-line bg-white p-6">
        <h1 className="text-3xl font-medium">{conference.name}</h1>
        <p className="mt-1 font-medium">{t("edition")}</p>
        <p className="mt-1 text-sm text-muted">{t("where")}</p>
        <p className="mt-4 text-sm">{t("slice")}</p>
      </section>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-muted uppercase">{t("quick")}</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {QUICK.map(({ href, key, Icon }) => (
          <li key={href}>
            <Link href={href} className="flex flex-col items-center gap-2 rounded-xl border border-line bg-white p-4 text-sm font-medium hover:border-accent">
              <Icon className="size-6 text-accent" aria-hidden />
              {nav(key)}
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-muted uppercase">{t("days")}</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {conference.days.map((day) => (
          <li key={day}>
            <Link href={`/program/${day}`} className="flex justify-between rounded-lg border border-line bg-white px-4 py-3 text-sm hover:border-accent">
              <span className="font-medium">{format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "long", day: "numeric", month: "long" })}</span>
              <span className="text-muted">{t("sessions", { count: sessionsOn(day).length })}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-3 text-sm font-semibold text-muted uppercase">{t("types")}</h2>
      <ul className="flex flex-wrap gap-2">
        {tracks.map((track) => (
          <li key={track.id}>
            <Link href={`/types/${track.id}`} className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm hover:border-accent">
              <span className={`type-chip type-${track.id}`}>{track.name}</span>
              <span className="text-muted">{t("sessions", { count: sessionsIn(track.id).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function NotFound() {
  const t = useTranslations("notFound");
  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h1 className="text-2xl font-medium">{t("title")}</h1>
      <p className="mt-2 text-sm text-muted">{t("body")}</p>
      <Link href="/" className="mt-4 inline-block font-semibold text-accent hover:underline">
        {t("home")}
      </Link>
    </section>
  );
}
