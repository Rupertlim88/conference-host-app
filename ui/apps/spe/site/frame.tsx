"use client";
// The frame gives every page the header, the navigation, the footer and the switch between their site and our version.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";

type Version = "theirs" | "ours";
const KEY = "spe-demo-version";
let version: Version | null = null;

function readVersion(): Version {
  if (version === null) {
    try {
      version = localStorage.getItem(KEY) === "ours" ? "ours" : "theirs";
    } catch {
      version = "theirs";
    }
  }
  return version;
}

function chooseVersion(next: Version) {
  version = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // The choice still holds until the page is reloaded.
  }
  window.dispatchEvent(new Event(KEY));
}

function subscribe(onChange: () => void) {
  window.addEventListener(KEY, onChange);
  return () => window.removeEventListener(KEY, onChange);
}

/** Which version the visitor is looking at: SPE's site as it is, or our version of it. */
export function useVersion(): Version {
  return useSyncExternalStore(subscribe, readVersion, () => "theirs");
}

const NAV = [
  { href: "/", key: "home" },
  { href: "/program", key: "program" },
  { href: "/streams", key: "streams" },
  { href: "/authors", key: "authors" },
  { href: "/search", key: "search" },
  { href: "/my-schedule", key: "mySchedule" },
] as const;

function NavLinks() {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <ul className="flex flex-col md:flex-row">
      {NAV.map(({ href, key }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              className={`block border-b-4 px-4 py-3 text-sm font-semibold text-white hover:no-underline ${active ? "border-amber" : "border-transparent hover:border-white/40"}`}
            >
              {t(key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function VersionSwitch() {
  const t = useTranslations("version");
  const ours = useVersion() === "ours";
  return (
    <button
      type="button"
      aria-pressed={ours}
      onClick={() => chooseVersion(ours ? "theirs" : "ours")}
      className="inline-flex overflow-hidden rounded-full border border-line text-xs font-semibold"
    >
      <span className={`px-3 py-1.5 ${ours ? "text-muted" : "bg-blue text-white"}`}>{t("theirs")}</span>
      <span className={`px-3 py-1.5 ${ours ? "bg-gold text-white" : "text-muted"}`}>{t("ours")}</span>
    </button>
  );
}

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations("frame");
  const ours = useVersion() === "ours";
  return (
    <div className="flex min-h-screen flex-col">
      <header>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4">
          <Link href="/" className="flex items-center gap-3 hover:no-underline">
            <span className="grid size-11 place-items-center rounded bg-blue text-sm font-black text-white" aria-hidden>
              EP
            </span>
            <span>
              <span className="block text-lg font-bold text-navy">{t("appName")}</span>
              <span className="block text-xs text-muted">{t("where")}</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted">{t("view")}</span>
            <VersionSwitch />
          </div>
        </div>
        <div className="bg-navy">
          <nav aria-label={t("menu")} className="mx-auto hidden max-w-6xl px-4 md:block">
            <NavLinks />
          </nav>
          <details className="px-4 py-2 text-white md:hidden">
            <summary className="cursor-pointer text-sm font-semibold">{t("menu")}</summary>
            <NavLinks />
          </details>
        </div>
        {ours && <p className="bg-gold px-4 py-1.5 text-center text-xs font-semibold text-white">{t("oursNotice")}</p>}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer className="bg-navy text-white/80">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-xs">
          <p>{t("footer")}</p>
          <a href="https://www.atce.org/2026-technical-program-1" target="_blank" rel="noreferrer" className="text-white">
            {t("source")}
          </a>
        </div>
      </footer>
    </div>
  );
}
