// The home page greets the visitor with the meeting's big tiles and its days at a glance.

import { BookOpen, CalendarDays, Layers, ListChecks } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { conference, sessionsOn, talks } from "./programme";
import { useDay } from "./schedule";

const TILES = [
  { href: "/schedule", key: "schedule", Icon: CalendarDays, tone: "bg-[#ecd3e6] text-accent" },
  { href: "/search", key: "abstracts", Icon: BookOpen, tone: "bg-[#d6eaf6] text-rail-dark" },
  { href: "/tracks", key: "tracks", Icon: Layers, tone: "bg-[#d9d8ec] text-band" },
  { href: "/my-schedule", key: "mySchedule", Icon: ListChecks, tone: "bg-[#e1e9d4] text-[#4c7a1f]" },
] as const;

export function Home() {
  const t = useTranslations("home");
  const day = useDay();
  return (
    <div>
      <h1 className="text-3xl font-black uppercase sm:text-4xl">{conference.name}</h1>
      <p className="mt-2 text-lg">{t("when", { edition: conference.edition, dates: conference.dates, venue: conference.venue })}</p>
      <p className="mt-3 max-w-3xl text-gray-700">{t("about", { talks: talks.length })}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {TILES.map(({ href, key, Icon, tone }) => (
          <li key={key}>
            <Link href={href} className={`flex h-44 flex-col justify-between rounded-md p-7 hover:brightness-95 ${tone}`}>
              <Icon className="size-12 self-end" aria-hidden />
              <span className="text-3xl font-bold uppercase">{t(`tiles.${key}`)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl font-black uppercase">{t("glance")}</h2>
      <ul className="mt-3 divide-y divide-white overflow-hidden rounded-lg">
        {conference.days.map((d) => (
          <li key={d}>
            <Link href={`/schedule/${d}`} className="flex justify-between gap-4 bg-card px-5 py-3 hover:bg-[#dfe4f3]">
              <span className="font-bold text-link">{day(d)}</span>
              <span>{t("sessions", { count: sessionsOn(d).length })}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
