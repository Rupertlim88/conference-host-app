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
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <Link href="/" className="flex items-center gap-2">
          <span aria-hidden className="text-3xl font-extrabold tracking-tight text-strong">
            {t("mark")}
            <span className="text-pop">.</span>
          </span>
          <span className="text-sm font-semibold uppercase text-strong">{t("name")}</span>
        </Link>
        <VersionSwitch />
      </header>
      <div className="rounded-lg bg-linear-to-r from-strong to-accent px-6 py-8 text-white sm:px-10">
        <p className="text-3xl font-extrabold uppercase sm:text-4xl">{conference.name}</p>
        <p className="mt-2 text-lg uppercase">
          {t("dates", {
            first: format.dateTime(noon(first), { month: "long", day: "numeric", timeZone: "UTC" }),
            last: format.dateTime(noon(last), { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }),
          })}
        </p>
        <p className="mt-1 inline-block rounded bg-white px-3 py-1 font-bold uppercase text-strong">{conference.city}</p>
      </div>
      <nav className="mt-6 overflow-x-auto border-y-4 border-strong py-3">
        <ul className="flex gap-1 whitespace-nowrap text-sm">
          {NAV.map(([href, key]) => (
            <li key={href}>
              <Link href={href} className={`inline-block rounded px-4 py-2.5 ${isActive(href) ? "bg-pop text-white" : "bg-strong text-white hover:bg-accent"}`}>
                {t(`nav.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main id="main" className="min-h-[50vh] py-8">
        {children}
      </main>
      <footer className="mt-12 border-t-4 border-strong py-8 text-sm">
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
