// Home welcomes the visitor and opens every part of the programme.
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";

import { Band } from "./frame";
import { dayDate, programme, sessionsOn } from "./programme";

const TILES = [
  { href: "/agenda", key: "agenda" },
  { href: "/tracks", key: "tracks" },
  { href: "/library", key: "library" },
  { href: "/speakers", key: "speakers" },
  { href: "/my-agenda", key: "myAgenda" },
] as const;

export async function Home() {
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const format = await getFormatter();
  const { conference, sessions, talks } = programme;
  return (
    <>
      <Band title={conference.name}>{t("intro", { sessions: sessions.length, talks: talks.length })}</Band>
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TILES.map(({ href, key }) => (
            <li key={href}>
              <Link href={href} className="block h-full rounded-lg border border-line p-5 hover:border-plum hover:no-underline">
                <span className="text-xl font-semibold text-plum">{nav(key)}</span>
                <span className="mt-2 block text-sm text-muted">{t(`tiles.${key}`)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <section className="space-y-3">
          <h2 className="border-b-2 border-amber pb-2">{t("days")}</h2>
          <ul className="divide-y divide-line">
            {conference.days.map((day) => (
              <li key={day}>
                <Link href={`/agenda/${day}`} className="flex justify-between py-3">
                  <span className="font-semibold">{format.dateTime(dayDate(day), { weekday: "long", month: "long", day: "numeric" })}</span>
                  <span className="text-sm text-muted">{t("sessionCount", { count: sessionsOn(day).length })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
