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
      <div className="bg-accent px-4 py-1.5 text-right text-xs">
        <Link href="/my-schedule" className="mr-4 hover:underline">
          {t("nav.mySchedule")}
        </Link>
        <Link href="/search" className="hover:underline">
          {t("nav.search")}
        </Link>
      </div>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-brand/10 px-4 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-leaf text-sm font-black text-white">
            {t("mark")}
          </span>
          <span className="text-xl font-extrabold tracking-tight">{t("name")}</span>
        </Link>
        <VersionSwitch />
      </header>
      <section className="bg-brand px-4 py-8 text-white sm:px-8 sm:py-12">
        <p className="mb-6 text-xs text-white/70">
          <Link href="/" className="underline">
            {t("crumbHome")}
          </Link>{" "}
          / {conference.name}
        </p>
        <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">{t("hero")}</h1>
        <p className="mt-4 text-lg text-leaf">
          {t("dates", {
            first: format.dateTime(noon(first), { month: "short", day: "numeric", timeZone: "UTC" }),
            last: format.dateTime(noon(last), { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
          })}
        </p>
        <p className="text-white/80">
          {conference.venue}, {conference.city}
        </p>
      </section>
      <nav className="overflow-x-auto border-b border-brand/10 px-4 py-2.5 sm:px-8">
        <ul className="flex gap-1 whitespace-nowrap">
          {NAV.map(([href, key]) => (
            <li key={href}>
              <Link
                href={href}
                className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${isActive(href) ? "bg-accent-strong text-white" : "hover:bg-brand-soft"}`}
              >
                {t(`nav.${key}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main id="main" className="mx-auto min-h-[50vh] max-w-4xl px-4 py-8 sm:px-8">
        {children}
      </main>
      <footer className="mt-12 bg-brand px-4 py-8 text-sm text-white/80 sm:px-8">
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
