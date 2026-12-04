"use client";
// The frame gives every page the header, the navigation, the footer and the switch between their site and our version.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";

type Version = "theirs" | "ours";
const KEY = "ana-demo-version";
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

/** Which version the visitor is looking at: ANA's site as it is, or our version of it. */
export function useVersion(): Version {
  return useSyncExternalStore(subscribe, readVersion, () => "theirs");
}

const NAV = [
  { href: "/", key: "home" },
  { href: "/schedule", key: "schedule" },
  { href: "/tracks", key: "tracks" },
  { href: "/speakers", key: "speakers" },
  { href: "/search", key: "search" },
  { href: "/my-schedule", key: "mySchedule" },
] as const;

function NavLinks() {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <ul className="flex flex-col gap-1 md:flex-row md:flex-wrap md:gap-2">
      {NAV.map(({ href, key }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              className={`block px-3 py-2 text-base uppercase text-white hover:no-underline ${active ? "bg-coral" : "hover:bg-white/10"}`}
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
      className="inline-flex overflow-hidden rounded-full border border-white/60 text-xs font-semibold"
    >
      <span className={`px-3 py-1.5 ${ours ? "text-white" : "bg-white text-coral"}`}>{t("theirs")}</span>
      <span className={`px-3 py-1.5 ${ours ? "bg-gold text-white" : "text-white"}`}>{t("ours")}</span>
    </button>
  );
}

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations("frame");
  const ours = useVersion() === "ours";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-gradient-to-r from-coral via-sunset to-night text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4">
          <Link href="/" className="flex items-center gap-3 text-white hover:no-underline">
            <span className="grid size-12 place-items-center rounded-full border-2 border-white text-sm font-bold" aria-hidden>
              NM
            </span>
            <span className="text-lg font-semibold">{t("appName")}</span>
          </Link>
          <nav aria-label={t("menu")} className="ml-auto hidden md:block">
            <NavLinks />
          </nav>
          <details className="w-full md:hidden">
            <summary className="cursor-pointer text-sm uppercase">{t("menu")}</summary>
            <NavLinks />
          </details>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-8 pt-2">
          <div className="inline-block bg-white px-6 py-4 text-ink shadow">
            <p className="text-xl font-semibold">{t("meeting")}</p>
            <p className="text-2xl font-bold text-coral">{t("edition")}</p>
            <p className="text-sm">{t("where")}</p>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="text-xs uppercase">{t("view")}</span>
            <VersionSwitch />
          </div>
        </div>
        {ours && <p className="bg-gold px-4 py-1.5 text-center text-xs font-semibold text-white">{t("oursNotice")}</p>}
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">{children}</main>
      <footer className="bg-night text-white/80">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-xs">
          <p>{t("footer")}</p>
          <a href="https://2026.myana.org/program/2026-schedule-at-a-glance/" target="_blank" rel="noreferrer" className="text-white">
            {t("source")}
          </a>
        </div>
      </footer>
    </div>
  );
}
