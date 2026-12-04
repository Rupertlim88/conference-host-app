"use client";
// Every page sits in one frame: header, navigation, footer and the switch between their site and ours.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { VersionSwitch } from "./ours";
import type { Conference } from "./programme";

const NAV = [
  ["/", "overview"],
  ["/schedule", "schedule"],
  ["/tracks", "tracks"],
  ["/speakers", "speakers"],
  ["/my-schedule", "mySchedule"],
  ["/search", "search"],
] as const;

const noon = (day: string) => new Date(`${day}T12:00:00Z`);

export function Frame({ conference, children }: { conference: Conference; children: ReactNode }) {
  const t = useTranslations("frame");
  const format = useFormatter();
  const path = usePathname();
  const first = conference.days[0] ?? "";
  const last = conference.days.at(-1) ?? first;
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 bg-night px-4 py-3 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5 text-white">
          <span aria-hidden className="grid size-10 place-items-center border-2 border-pop font-serif text-sm font-bold text-pop">
            {t("mark")}
          </span>
          <span className="font-serif text-xl">{t("name")}</span>
        </Link>
        <VersionSwitch />
      </header>
      <div className="bg-linear-to-r from-night via-strong to-accent px-4 py-6 text-white sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-2xl font-semibold uppercase leading-tight sm:text-3xl">{conference.name}</p>
            <p className="mt-1 text-sm text-white/80">
              {t("dates", {
                first: format.dateTime(noon(first), { month: "long", day: "numeric", timeZone: "UTC" }),
                last: format.dateTime(noon(last), { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
              })}{" "}
              · {conference.venue}, {conference.city}
            </p>
          </div>
          <nav className="max-w-full overflow-x-auto">
            <ul className="flex gap-1 whitespace-nowrap text-sm font-bold uppercase">
              {NAV.map(([href, key]) => (
                <li key={href}>
                  <Link href={href} className={`inline-block px-3 py-2 ${isActive(href) ? "border-b-2 border-pop text-pop" : "hover:text-pop"}`}>
                    {t(`nav.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <main id="main" className="mx-auto min-h-[50vh] max-w-6xl px-4 py-8 sm:px-10">
        {children}
      </main>
      <footer className="mt-12 bg-night px-4 py-8 text-sm text-white/80 sm:px-10">
        <p className="font-serif text-lg text-white">{t("name")}</p>
        <p className="mt-2 max-w-2xl">{t("disclaimer")}</p>
        <p className="mt-2">
          <a href={conference.source} className="underline" rel="noopener noreferrer">
            {t("source")}
          </a>
        </p>
      </footer>
    </>
  );
}
