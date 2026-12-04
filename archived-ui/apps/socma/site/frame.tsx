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
      <header className="bg-strong px-4 text-white sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span aria-hidden className="grid size-9 place-items-center rounded-full bg-pop text-sm font-bold">
              {t("mark")}
            </span>
            <span className="font-semibold">{t("name")}</span>
          </Link>
          <VersionSwitch />
        </div>
        <nav className="overflow-x-auto">
          <ul className="flex justify-start gap-1 whitespace-nowrap md:justify-center">
            {NAV.map(([href, key]) => (
              <li key={href}>
                <Link href={href} className={`inline-block px-5 py-4 ${isActive(href) ? "bg-white/20" : "hover:bg-white/10"}`}>
                  {t(`nav.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <div className="bg-soft px-4 py-5 sm:px-8">
        <div className="mx-auto max-w-6xl border border-ink/20 bg-white p-4">
          <div className="bg-linear-to-r from-strong via-strong to-accent px-6 py-8 text-white sm:px-12">
            <p className="text-3xl font-bold leading-tight sm:text-4xl">{conference.name}</p>
            <p className="mt-3 border-t-2 border-pop pt-3 text-xl uppercase">
              {t("dates", {
                first: format.dateTime(noon(first), { month: "long", day: "numeric", timeZone: "UTC" }),
                last: format.dateTime(noon(last), { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
              })}
            </p>
            <p className="text-lg uppercase text-pop">{conference.venue}</p>
          </div>
        </div>
      </div>
      <main id="main" className="mx-auto min-h-[50vh] max-w-6xl px-4 py-10 sm:px-8">
        {children}
      </main>
      <footer className="mt-12 bg-strong px-4 py-8 text-sm text-white/80 sm:px-8">
        <p className="font-semibold text-white">{t("name")}</p>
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
