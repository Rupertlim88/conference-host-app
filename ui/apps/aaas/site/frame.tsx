"use client";

// Every page sits in one frame: the black band with the demo's name and the switch, the side menu, and the footer.
import { Menu } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { useOurVersion } from "./ours";

const MEETING_SITE = "https://meetings.aaas.org/";

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#19c3cf" />
      <path d="M8 9l7 7-7 7M16 9l7 7-7 7" fill="none" stroke="#0b0b0c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Switch() {
  const t = useTranslations("frame");
  const [ours, flip] = useOurVersion();
  const side = (active: boolean) => `rounded-full px-2 py-1 sm:px-2.5 ${active ? "bg-gold text-black" : "text-white/80"}`;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ours}
      aria-label={t("switch")}
      onClick={flip}
      className="ml-auto flex shrink-0 items-center rounded-full border border-gold/70 p-0.5 lg:ml-0 text-[11px] font-semibold sm:text-xs"
    >
      <span className={side(!ours)}>{t("theirs")}</span>
      <span className={side(ours)}>{t("ours")}</span>
    </button>
  );
}

function Nav({ days, onPick }: { days: string[]; onPick: () => void }) {
  const t = useTranslations("nav");
  const f = useTranslations("frame");
  const format = useFormatter();
  const item = "block rounded px-3 py-1.5 text-ink no-underline hover:bg-wash";
  const link = (href: string, label: string) => (
    <Link href={href} className={item} onClick={onPick}>
      {label}
    </Link>
  );
  return (
    <nav className="space-y-1 p-3 text-sm">
      <form action="/search" className="mb-3 flex gap-1" role="search">
        <label htmlFor="nav-search" className="sr-only">
          {f("searchLabel")}
        </label>
        <input id="nav-search" name="q" placeholder={f("searchPlaceholder")} className="min-w-0 flex-1 rounded border border-line px-2 py-1" />
        <button type="submit" className="rounded bg-band px-3 py-1 font-semibold text-white">
          {f("searchButton")}
        </button>
      </form>
      {link("/", t("home"))}
      <p className="px-3 pt-2 text-xs font-semibold tracking-wide text-muted uppercase">{t("byDay")}</p>
      {days.map((day) => (
        <Link key={day} href={`/day/${day}`} className={`${item} pl-6`} onClick={onPick}>
          {format.dateTime(new Date(`${day}T12:00:00-06:00`), { weekday: "long", month: "short", day: "numeric" })}
        </Link>
      ))}
      {link("/types", t("types"))}
      {link("/sections", t("sections"))}
      {link("/registration", t("registration"))}
      {link("/people", t("people"))}
      {link("/exhibitors", t("exhibitors"))}
      {link("/info", t("info"))}
      <a href={`${MEETING_SITE}registration`} className={item}>
        {t("register")} ↗
      </a>
      {link("/my-schedule", t("mySchedule"))}
      {link("/search", t("search"))}
    </nav>
  );
}

/** The frame around every page. */
export function Frame({ days, children }: { days: string[]; children: ReactNode }) {
  const t = useTranslations("frame");
  const [ours] = useOurVersion();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-band text-white">
        <div className="flex items-center gap-3 px-4 py-3">
          <button type="button" aria-label={t("menu")} aria-expanded={open} onClick={() => setOpen(!open)} className="md:hidden">
            <Menu className="size-6" />
          </button>
          <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold text-white no-underline">
            <Mark />
            <span className="leading-tight">{t("name")}</span>
          </Link>
          <div className="ml-auto hidden text-right text-xs leading-tight lg:block">
            <p className="font-semibold tracking-wide uppercase">{t("meeting")}</p>
            <p className="text-accent">{t("where")}</p>
          </div>
          <Switch />
        </div>
        <div className="h-1 bg-gradient-to-r from-accent via-fuchsia-600 to-orange-500" />
      </header>
      {ours && <p className="border-b border-gold bg-amber-50 px-4 py-1.5 text-sm">{t("oursBanner")}</p>}
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className={`${open ? "block" : "hidden"} border-b border-line md:block md:w-64 md:shrink-0 md:border-r md:border-b-0`}>
          <Nav days={days} onPick={() => setOpen(false)} />
        </aside>
        <main className="min-w-0 flex-1 px-4 py-5 md:px-8">{children}</main>
      </div>
      <footer className="border-t border-line bg-wash px-4 py-4 text-xs text-muted">
        <p>{t("footer")}</p>
        <a href={MEETING_SITE}>{t("footerLink")} ↗</a>
      </footer>
    </div>
  );
}
