"use client";
// The frame gives every page the header, the navigation, the footer and the switch between their site and our version.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";

type Version = "theirs" | "ours";
const KEY = "asn-demo-version";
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

/** Which version the visitor is looking at: ASN's site as it is, or our version of it. */
export function useVersion(): Version {
  return useSyncExternalStore(subscribe, readVersion, () => "theirs");
}

const NAV = [
  { href: "/", key: "home" },
  { href: "/days", key: "days" },
  { href: "/pathways", key: "pathways" },
  { href: "/faculty", key: "faculty" },
  { href: "/search", key: "search" },
  { href: "/agenda-builder", key: "agenda" },
] as const;

function NavLinks() {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <ul className="flex flex-col gap-1 md:flex-row md:gap-6">
      {NAV.map(({ href, key }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              className={`block py-2 text-xs uppercase tracking-[0.15em] hover:no-underline ${active ? "text-teal" : "text-ink"}`}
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
      className="inline-flex overflow-hidden rounded-full border border-white/40 text-xs font-semibold"
    >
      <span className={`px-3 py-1.5 ${ours ? "text-white/70" : "bg-white text-night"}`}>{t("theirs")}</span>
      <span className={`px-3 py-1.5 ${ours ? "bg-gold text-white" : "text-white/70"}`}>{t("ours")}</span>
    </button>
  );
}

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations("frame");
  const ours = useVersion() === "ours";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-night text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4">
          <p className="text-[11px] uppercase tracking-[0.15em] text-white/70">{t("meeting")}</p>
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.15em] text-white/70">{t("view")}</span>
            <VersionSwitch />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex flex-wrap items-center gap-4 bg-white px-5 py-4 text-ink shadow">
            <Link href="/" className="flex items-center gap-3 hover:no-underline">
              <span className="grid size-10 place-items-center rounded-full bg-teal text-sm font-bold text-white" aria-hidden>
                KM
              </span>
              <span className="text-lg font-semibold text-brand">{t("appName")}</span>
            </Link>
            <nav aria-label={t("menu")} className="ml-auto hidden md:block">
              <NavLinks />
            </nav>
            <details className="w-full md:hidden">
              <summary className="cursor-pointer text-xs uppercase tracking-[0.15em] text-brand">{t("menu")}</summary>
              <NavLinks />
            </details>
          </div>
          <p className="mt-5 text-2xl uppercase tracking-[0.1em] text-white/90 sm:mt-8 sm:text-3xl">{t("hero")}</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.15em] text-flame sm:mt-6">{t("where")}</p>
        </div>
        {ours && <p className="bg-gold px-4 py-1.5 text-center text-xs font-semibold text-white">{t("oursNotice")}</p>}
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer className="bg-night text-white/80">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-xs">
          <p>{t("footer")}</p>
          <a href="https://www.asn-online.org/education/kidneyweek/2026/program-annual.aspx" target="_blank" rel="noreferrer" className="text-white">
            {t("source")}
          </a>
        </div>
      </footer>
    </div>
  );
}
