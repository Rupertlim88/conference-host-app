// Home introduces the conference and leads to every part of the program; a missing page leads back to it.

import { CalendarCheck, CalendarDays, Layers, Search, Users } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { conference, sessionsIn, sessionsOn, tracks } from "./programme";

const QUICK = [
  { href: "/schedule", key: "program", Icon: CalendarDays },
  { href: "/tracks", key: "types", Icon: Layers },
  { href: "/people", key: "people", Icon: Users },
  { href: "/search", key: "search", Icon: Search },
  { href: "/my-agenda", key: "mySchedule", Icon: CalendarCheck },
] as const;

export function Home() {
  const t = useTranslations("home");
  const nav = useTranslations("nav");
  const format = useFormatter();
  return (
    <>
      <section className="rounded-lg bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-accent uppercase">{conference.name}</p>
        <h1 className="mt-1 text-2xl font-bold text-band">{t("edition")}</h1>
        <p className="mt-1 text-muted">{t("where")}</p>
        <p className="mt-4 text-sm">{t("slice")}</p>
      </section>

      <h2 className="mt-8 mb-3 text-lg font-bold text-band">{t("quick")}</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {QUICK.map(({ href, key, Icon }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-2 rounded-lg bg-white p-4 text-sm font-semibold shadow-sm hover:ring-2 hover:ring-accent">
              <Icon className="size-5 text-accent" aria-hidden />
              {nav(key)}
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-3 text-lg font-bold text-band">{t("days")}</h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {conference.days.map((day) => (
          <li key={day}>
            <Link href={`/schedule/${day}`} className="block rounded-lg bg-white p-4 shadow-sm hover:ring-2 hover:ring-accent">
              <span className="block font-semibold">{format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "long", month: "long", day: "numeric" })}</span>
              <span className="text-sm text-muted">{t("sessions", { count: sessionsOn(day).length })}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-3 text-lg font-bold text-band">{t("types")}</h2>
      <ul className="divide-y divide-line rounded-lg bg-white shadow-sm">
        {tracks.map((track) => (
          <li key={track.id}>
            <Link href={`/tracks/${track.id}`} className="flex justify-between gap-3 px-4 py-3 text-sm hover:bg-page">
              <span className="font-medium">{track.name}</span>
              <span className="shrink-0 text-muted">{t("sessions", { count: sessionsIn(track.id).length })}</span>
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
    <section className="rounded-lg bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-band">{t("title")}</h1>
      <p className="mt-2 text-sm text-muted">{t("body")}</p>
      <Link href="/" className="mt-4 inline-block font-semibold text-accent hover:underline">
        {t("home")}
      </Link>
    </section>
  );
}
