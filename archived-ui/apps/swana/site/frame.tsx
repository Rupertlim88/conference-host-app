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
  const current = NAV.find(([href]) => href !== "/" && isActive(href));

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 shadow-sm sm:px-10">
        <Link href="/" className="flex items-baseline gap-2">
          <span aria-hidden className="text-3xl font-black tracking-tight text-strong">
            {t("mark")}
            <span className="text-pop">/</span>
          </span>
          <span className="text-sm font-bold uppercase text-strong">{t("name")}</span>
        </Link>
        <VersionSwitch />
      </header>
      <p className="px-4 pt-6 text-sm sm:px-10 sm:text-base">
        <Link href="/" className="font-semibold text-accent hover:underline">
          {conference.name}
        </Link>
        {current && <span>{` / ${t(`nav.${current[1]}`)}`}</span>}
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 px-4 py-6 sm:px-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="h-fit">
          <div className="bg-strong px-6 py-6 text-white">
            <p className="text-3xl font-black">{conference.name}</p>
            <p className="mt-1 text-sm text-white/80">
              {t("dates", {
                first: format.dateTime(noon(first), { month: "short", day: "numeric", timeZone: "UTC" }),
                last: format.dateTime(noon(last), { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
              })}{" "}
              · {conference.city}
            </p>
          </div>
          <nav className="bg-plum text-white">
            <p className="px-6 pt-4 pb-2 font-bold">{t("agenda")}</p>
            <ul className="flex flex-wrap pb-3 lg:block">
              {NAV.map(([href, key]) => (
                <li key={href}>
                  <Link href={href} className={`block px-6 py-2 text-sm ${isActive(href) ? "bg-white/20 font-bold" : "hover:bg-white/10"}`}>
                    {t(`nav.${key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <main id="main" className="min-h-[50vh]">
          {children}
        </main>
      </div>
      <footer className="mt-12 bg-strong px-4 py-8 text-sm text-white/80 sm:px-10">
        <p className="font-bold text-white">{t("name")}</p>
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
