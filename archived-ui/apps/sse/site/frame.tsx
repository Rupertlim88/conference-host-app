// The frame gives every page the banner, navigation, footer and version switch, and the page for a missing address.
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { VersionSwitch } from "./ours";
import { conference } from "./programme";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return { title: t("title"), description: t("description") };
}

const NAV = [
  ["program", `/day/${conference.days[0]}`],
  ["types", "/types"],
  ["presenters", "/presenters"],
  ["search", "/search"],
] as const;

async function NavLinks({ className }: { className: string }) {
  const t = await getTranslations("frame.nav");
  return (
    <>
      {NAV.map(([key, href]) => (
        <Link key={key} href={href} className={className}>
          {t(key)}
        </Link>
      ))}
    </>
  );
}

export async function Frame({ children }: { children: ReactNode }) {
  const t = await getTranslations("frame");
  return (
    <div className="mx-auto min-h-screen max-w-6xl bg-white shadow">
      <div className="flex items-center justify-end gap-3 bg-deep px-4 py-1.5 text-right">
        <VersionSwitch />
      </div>
      <header>
        <Link
          href="/"
          aria-label={t("home")}
          className="block bg-banner px-6 py-6 text-deep md:px-12 md:py-10"
        >
          <span className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full border-4 border-deep text-xl font-black md:size-20 md:text-3xl">
              E26
            </span>
            <span>
              <span className="block text-4xl leading-none font-black tracking-tight uppercase md:text-7xl">
                {t("banner")}
              </span>
              <span className="mt-2 block text-lg font-bold md:text-2xl">
                {t("where")} <span className="font-semibold">{t("demo")}</span>
              </span>
            </span>
          </span>
          <span className="mt-3 block text-xs font-bold md:text-sm">
            {t("societies")}
          </span>
        </Link>
        <div className="h-5 bg-lime" />
        <nav className="hidden flex-wrap gap-x-8 bg-steel px-6 py-3 md:flex">
          <NavLinks className="text-white hover:underline" />
        </nav>
        <details className="bg-steel px-4 py-2 md:hidden">
          <summary className="cursor-pointer font-semibold text-white">
            {t("menu")}
          </summary>
          <nav className="flex flex-col py-2">
            <NavLinks className="py-1.5 text-white" />
          </nav>
        </details>
      </header>
      <main className="px-4 py-6 md:px-8">{children}</main>
      <footer className="border-t-4 border-lime bg-steel px-6 py-6 text-sm text-white">
        <p>{t("footer")}</p>
        <p className="mt-2">
          {t("source")}{" "}
          <a
            href="https://www.xcdsystem.com/evolution/program/o5SCPR5/index.cfm"
            className="underline"
          >
            {t("sourceLink")}
          </a>
        </p>
      </footer>
    </div>
  );
}

export async function NotFound() {
  const t = await getTranslations("frame");
  return (
    <>
      <h1 className="text-2xl">{t("notFoundTitle")}</h1>
      <p className="mt-3">{t("notFoundText")}</p>
      <Link
        href="/"
        className="mt-4 inline-block font-bold text-steel-dark underline"
      >
        {t("backHome")}
      </Link>
    </>
  );
}
