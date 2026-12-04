// The frame gives every page the header, the menu rail, the footer and the Their site / Our version switch.

import { Menu, Search } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { OursProvider, OursSwitch } from "./ours";
import { conference } from "./programme";

const OURS_COOKIE = "ours";

export async function generateMetadata() {
  const t = await getTranslations("frame");
  return { title: t("name"), description: t("tagline") };
}

/** The demo's own mark: plain letters, never the society's logo. */
function Mark({ size = "size-11" }: { size?: string }) {
  return <span className={`grid ${size} shrink-0 place-items-center rounded-md bg-white text-sm font-black text-band`}>F26</span>;
}

async function MenuItems() {
  const t = await getTranslations("frame.nav");
  const format = await getFormatter();
  const item = "block px-6 py-2.5 text-lg font-bold text-white hover:bg-rail-dark";
  return (
    <ul className="py-4">
      <li><Link className={item} href="/">{t("home")}</Link></li>
      <li><Link className={item} href="/my-schedule">{t("mySchedule")}</Link></li>
      <li>
        <Link className={item} href="/schedule">{t("schedule")}</Link>
        <ul className="pb-2">
          {conference.days.map((day) => (
            <li key={day}>
              <Link className="block py-1 pr-6 pl-10 text-white hover:underline" href={`/schedule/${day}`}>
                {format.dateTime(new Date(`${day}T12:00:00Z`), { weekday: "short", month: "short", day: "numeric" })}
              </Link>
            </li>
          ))}
        </ul>
      </li>
      <li><Link className={item} href="/tracks">{t("tracks")}</Link></li>
      <li><Link className={item} href="/search">{t("abstracts")}</Link></li>
      <li><Link className={item} href="/people">{t("speakers")}</Link></li>
    </ul>
  );
}

export async function Frame({ children }: { children: ReactNode }) {
  const t = await getTranslations("frame");
  const ours = (await cookies()).get(OURS_COOKIE)?.value === "1";
  return (
    <OursProvider cookie={OURS_COOKIE} initial={ours}>
      <header className="bg-band text-white">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 lg:px-7">
          <Link href="/" className="flex items-center gap-3">
            <Mark />
            <span className="leading-tight">
              <span className="block text-lg font-bold">{t("name")}</span>
              <span className="block text-xs">{t("tagline")}</span>
            </span>
          </Link>
          <form action="/search" role="search" className="hidden min-w-64 flex-1 justify-end md:flex">
            <label className="flex w-full max-w-sm items-center rounded border-2 border-white/40 bg-band-dark px-3">
              <span className="sr-only">{t("searchLabel")}</span>
              <input name="q" placeholder={t("searchPlaceholder")} className="w-full bg-transparent py-2 text-white placeholder:text-white/80 focus:outline-none" />
              <button type="submit" aria-label={t("search")}>
                <Search className="size-5" aria-hidden />
              </button>
            </label>
          </form>
          <div className="ml-auto md:ml-0">
            <OursSwitch />
          </div>
        </div>
      </header>
      <div className="lg:flex">
        <nav aria-label={t("menu")} className="bg-rail lg:min-h-screen lg:w-72 lg:shrink-0">
          <details className="lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 font-bold text-white">
              <Menu className="size-5" aria-hidden />
              {t("menu")}
            </summary>
            <MenuItems />
          </details>
          <div className="hidden lg:block">
            <MenuItems />
          </div>
        </nav>
        <main className="min-w-0 flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>
      <footer className="bg-band-dark px-4 py-6 text-sm text-white lg:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <Mark size="size-8" />
          <p className="max-w-3xl">{t("footer", { meeting: conference.name, edition: conference.edition, dates: conference.dates })}</p>
        </div>
        <a className="mt-2 inline-block underline" href={conference.source}>
          {t("source")}
        </a>
      </footer>
    </OursProvider>
  );
}

/** What a visitor sees at an address that leads nowhere. */
export async function NotFound() {
  const t = await getTranslations("frame.notFound");
  return (
    <div>
      <h1 className="text-3xl font-black uppercase">{t("title")}</h1>
      <p className="mt-3">{t("body")}</p>
      <Link className="mt-4 inline-block text-link underline" href="/">
        {t("home")}
      </Link>
    </div>
  );
}
