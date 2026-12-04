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
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="mt-2 flex flex-wrap items-stretch overflow-hidden border-b-4 border-strong">
        <Link href="/" className="flex items-center gap-3 py-4 pr-6">
          <span aria-hidden className="grid size-11 place-items-center rounded-full bg-teal text-sm font-bold text-white">
            {t("mark")}
          </span>
          <span className="text-2xl font-extrabold leading-none text-strong">{t("name")}</span>
        </Link>
        <p className="hidden flex-1 items-center border-l-2 border-pop pl-6 text-lg font-bold leading-tight text-strong md:flex">{t("tagline")}</p>
        <div className="flex flex-col justify-center bg-linear-to-r from-strong to-pop px-6 py-3 text-right text-white max-md:w-full max-md:text-left">
          <p className="text-2xl">
            {t("dates", {
              first: format.dateTime(noon(first), { month: "short", day: "numeric", timeZone: "UTC" }),
              last: format.dateTime(noon(last), { month: "short", day: "numeric", timeZone: "UTC" }),
            })}
          </p>
          <p>{conference.city}</p>
        </div>
      </header>
      <nav className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-r-3xl bg-strong pr-4">
        <ul className="flex overflow-x-auto whitespace-nowrap text-sm font-bold text-white">
          {NAV.map(([href, key]) => (
            <li key={href}>
              <Link href={href} className={`inline-block px-4 py-3.5 ${isActive(href) ? "bg-white/20" : "hover:bg-white/10"}`}>
                {t(`nav.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
        <VersionSwitch />
      </nav>
      <main id="main" className="min-h-[50vh] py-8">
        {children}
      </main>
      <footer className="mt-12 border-t border-ink/20 py-8 text-sm">
        <p className="font-bold text-strong">{t("name")}</p>
        <p className="mt-2 max-w-2xl">{t("disclaimer")}</p>
        <p className="mt-2">
          <a href={conference.source} className="text-accent underline" rel="noopener noreferrer">
            {t("source")}
          </a>
        </p>
      </footer>
    </div>
  );
}
