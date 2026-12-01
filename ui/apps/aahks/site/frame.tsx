// The frame gives every page the menu bar, the footer and the Their site / Our version switch.

import { Menu, Search } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { OursProvider, OursSwitch } from "./ours";
import { conference } from "./programme";

const OURS_COOKIE = "ours";
const LINKS = [
  { href: "/schedule", key: "schedule" },
  { href: "/topics", key: "topics" },
  { href: "/search", key: "papers" },
  { href: "/people", key: "presenters" },
  { href: "/my-schedule", key: "mySchedule" },
] as const;

export async function generateMetadata() {
  const t = await getTranslations("frame");
  return { title: t("name"), description: t("tagline") };
}

/** The demo's own mark: plain letters, never the society's logo. */
function Mark() {
  return <span className="grid size-11 shrink-0 place-items-center rounded-full bg-violet text-sm font-black text-white">P26</span>;
}

export async function Frame({ children }: { children: ReactNode }) {
  const t = await getTranslations("frame");
  const ours = (await cookies()).get(OURS_COOKIE)?.value === "1";
  const links = LINKS.map(({ href, key }) => (
    <li key={key}>
      <Link href={href} className="block px-3 py-2 font-semibold text-gray-600 hover:text-brand">
        {t(`nav.${key}`)}
      </Link>
    </li>
  ));
  return (
    <OursProvider cookie={OURS_COOKIE} initial={ours}>
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-3">
            <Mark />
            <span className="leading-tight">
              <span className="block text-lg font-bold text-brand">{t("name")}</span>
              <span className="block text-xs text-gray-600">{t("short")}</span>
            </span>
          </Link>
          <nav aria-label={t("menu")} className="hidden flex-1 lg:block">
            <ul className="flex justify-end">{links}</ul>
          </nav>
          <form action="/search" role="search" className="hidden items-center gap-1 md:flex">
            <label>
              <span className="sr-only">{t("searchLabel")}</span>
              <input name="q" placeholder={t("searchPlaceholder")} className="w-40 border-b border-gray-300 px-1 py-1 text-sm focus:outline-none" />
            </label>
            <button type="submit" aria-label={t("search")} className="text-gray-600">
              <Search className="size-5" aria-hidden />
            </button>
          </form>
          <div className="ml-auto lg:ml-0">
            <OursSwitch />
          </div>
        </div>
        <details className="border-t border-gray-200 lg:hidden">
          <summary className="flex cursor-pointer items-center gap-2 px-4 py-2 font-semibold text-gray-700">
            <Menu className="size-5" aria-hidden />
            {t("menu")}
          </summary>
          <ul className="px-2 pb-2">{links}</ul>
        </details>
      </header>
      <main className="min-h-[60vh]">{children}</main>
      <footer className="bg-navy px-4 py-8 text-sm text-white">
        <div className="mx-auto max-w-7xl">
          <p className="max-w-3xl">{t("footer", { meeting: conference.name, edition: conference.edition, dates: conference.dates, venue: conference.venue })}</p>
          <a className="mt-2 inline-block text-sun underline" href={conference.source}>
            {t("source")}
          </a>
        </div>
      </footer>
    </OursProvider>
  );
}

/** What a visitor sees at an address that leads nowhere. */
export async function NotFound() {
  const t = await getTranslations("frame.notFound");
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-4xl text-navy">{t("title")}</h1>
      <p className="mt-3">{t("body")}</p>
      <Link className="mt-4 inline-block font-semibold text-brand underline" href="/">
        {t("home")}
      </Link>
    </div>
  );
}
