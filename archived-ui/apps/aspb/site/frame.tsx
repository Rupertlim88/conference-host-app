// The frame gives every page the header, navigation, footer and version switch, and the page for a missing address.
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
  ["agenda", `/agenda/${conference.days[0]}`],
  ["program", "/program"],
  ["speakers", "/speakers"],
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

async function Logo() {
  const t = await getTranslations("frame");
  return (
    <Link href="/" className="flex items-center gap-3" aria-label={t("home")}>
      <span className="grid size-12 place-items-center rounded-full border-2 border-rust font-serif text-lg font-bold text-rust">
        PB
      </span>
      <span className="font-serif leading-none">
        <span className="block text-xl font-bold text-rust">
          {t("logoTop")} {t("logoBottom")}{" "}
          <span className="text-teal">{t("logoYear")}</span>
        </span>
        <span className="mt-1 block text-xs font-semibold text-teal">
          {t("where")} · {t("demo")}
        </span>
      </span>
    </Link>
  );
}

export async function Frame({ children }: { children: ReactNode }) {
  const t = await getTranslations("frame");
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-teal-dark">
        <div className="mx-auto flex max-w-6xl items-center justify-end px-4 py-1.5 text-right">
          <VersionSwitch />
        </div>
      </div>
      <header className="bg-cream">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-4">
          <Logo />
          <nav className="ml-auto hidden gap-6 md:flex">
            <NavLinks className="font-serif font-semibold text-teal hover:text-orange" />
          </nav>
          <details className="relative ml-auto md:hidden">
            <summary className="cursor-pointer list-none rounded border border-teal px-3 py-1 font-serif font-semibold text-teal">
              {t("menu")}
            </summary>
            <nav className="absolute right-0 z-10 mt-2 flex w-56 flex-col rounded border border-teal/30 bg-white p-2 shadow-lg">
              <NavLinks className="rounded px-3 py-2 font-serif font-semibold text-teal hover:bg-cream" />
            </nav>
          </details>
        </div>
        <div className="stripes" />
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-12">
        <div className="stripes" />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm md:grid-cols-3">
          <div>
            <h2 className="mb-2 text-sm tracking-wider uppercase">
              {t("footerAbout")}
            </h2>
            <p>{t("footerAboutText")}</p>
          </div>
          <div>
            <h2 className="mb-2 text-sm tracking-wider uppercase">
              {t("footerProgram")}
            </h2>
            <nav className="flex flex-col gap-1">
              <NavLinks className="text-teal hover:underline" />
            </nav>
          </div>
          <div>
            <h2 className="mb-2 text-sm tracking-wider uppercase">
              {t("footerSource")}
            </h2>
            <p>{t("footerSourceText")}</p>
            <a
              href="https://plantbiology.aspb.org/"
              className="mt-2 inline-block text-teal underline"
            >
              {t("footerSourceLink")}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** The dark band at the top of each page, with its breadcrumb and title. */
export async function PageHeader({
  crumb,
  title,
}: {
  crumb: string;
  title: string;
}) {
  const t = await getTranslations("frame");
  return (
    <div className="bg-teal">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold">
          <Link href="/" className="text-teal">
            {t("home")}
          </Link>
          <span className="mx-1 text-teal">»</span>
          <span className="text-rust">{crumb}</span>
        </p>
        <h1 className="mt-3 text-3xl text-white md:text-4xl">{title}</h1>
      </div>
    </div>
  );
}

export async function NotFound() {
  const t = await getTranslations("frame");
  return (
    <>
      <PageHeader crumb={t("notFoundTitle")} title={t("notFoundTitle")} />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p>{t("notFoundText")}</p>
        <Link
          href="/"
          className="mt-4 inline-block font-semibold text-orange underline"
        >
          {t("backHome")}
        </Link>
      </div>
    </>
  );
}
