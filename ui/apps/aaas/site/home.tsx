// Home welcomes the visitor and offers every way into the programme.
import { CalendarDays, Info, Layers, Search, Star, Store, Ticket, Users, type LucideIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";

import { conference, noonOf } from "./programme";

export function Home() {
  const t = useTranslations("home");
  const nav = useTranslations("nav");
  const format = useFormatter();
  const tiles: [string, string, LucideIcon][] = [
    ["/types", nav("types"), Layers],
    ["/sections", nav("sections"), Star],
    ["/registration", nav("registration"), Ticket],
    ["/people", nav("people"), Users],
    ["/exhibitors", nav("exhibitors"), Store],
    ["/my-schedule", nav("mySchedule"), CalendarDays],
    ["/search", nav("search"), Search],
    ["/info", nav("info"), Info],
  ];
  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-lg bg-band px-5 py-6 text-white">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="mt-2 max-w-2xl text-white/85">{t("intro")}</p>
      </div>
      <h2 className="mt-6 text-lg font-semibold">{t("days")}</h2>
      <ul className="mt-2 grid gap-3 sm:grid-cols-3">
        {conference.days.map((day) => (
          <li key={day}>
            <Link href={`/day/${day}`} className="block rounded-lg border border-line px-4 py-3 text-center font-semibold no-underline hover:border-accent">
              {format.dateTime(noonOf(day), { weekday: "long" })}
              <span className="block text-sm font-normal text-muted">
                {format.dateTime(noonOf(day), { month: "long", day: "numeric", year: "numeric" })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-6 text-lg font-semibold">{t("explore")}</h2>
      <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(([href, label, Icon]) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full flex-col items-center gap-2 rounded-lg border border-line px-3 py-5 text-center text-sm font-semibold text-ink no-underline hover:border-accent"
            >
              <Icon className="size-7 text-link" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
