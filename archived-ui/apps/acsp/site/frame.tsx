"use client";

// Every page sits in one frame: a header band with the version switch, a row of tabs, and a footer.

import { CalendarCheck, CalendarDays, House, Layers, Search, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

const VERSION_KEY = "agenda-atlas-version";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readVersion() {
  try {
    return localStorage.getItem(VERSION_KEY) === "ours";
  } catch {
    return false;
  }
}

function saveVersion(ours: boolean) {
  try {
    localStorage.setItem(VERSION_KEY, ours ? "ours" : "theirs");
  } catch {
    // Storage blocked: the choice lasts until the page closes.
  }
  listeners.forEach((listener) => listener());
}

/** Whether the visitor has switched to our version; their site until they do. */
export function useOurVersion() {
  return useSyncExternalStore(subscribe, readVersion, () => false);
}

function VersionSwitch() {
  const t = useTranslations("version");
  const ours = useOurVersion();
  const now = t(ours ? "ours" : "theirs");
  const next = t(ours ? "theirs" : "ours");
  return (
    <div role="group" aria-label={t("label")} className="flex items-center gap-2 text-xs">
      <span className={`rounded-full px-2 py-1 font-semibold ${ours ? "bg-gold text-gold-ink" : "bg-white/15 text-white"}`}>
        {t("showing", { name: now })}
      </span>
      <button
        type="button"
        onClick={() => saveVersion(!ours)}
        className="rounded-md border border-gold bg-band-deep px-2 py-1 font-semibold text-white hover:bg-gold hover:text-gold-ink"
      >
        {t("switchTo", { name: next })}
      </button>
    </div>
  );
}

const LINKS = [
  { href: "/", key: "home", Icon: House },
  { href: "/schedule", key: "program", Icon: CalendarDays },
  { href: "/tracks", key: "types", Icon: Layers },
  { href: "/people", key: "people", Icon: Users },
  { href: "/search", key: "search", Icon: Search },
  { href: "/my-agenda", key: "mySchedule", Icon: CalendarCheck },
] as const;

function Tabs() {
  const t = useTranslations("nav");
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  return (
    <nav aria-label={t("label")} className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl overflow-x-auto px-2 md:px-6">
        {LINKS.map(({ href, key, Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-1.5 border-b-[3px] px-3 py-3 text-sm font-semibold ${
              active(href) ? "border-accent text-band" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {t(key)}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-band text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <svg viewBox="0 0 64 64" aria-hidden className="size-8 shrink-0">
              <path d="M10 48 24 16l14 20 7-9 9 21Z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
              <circle cx="46" cy="16" r="6" fill="#4fc3c9" />
            </svg>
            <span className="leading-tight">
              <span className="block text-lg font-bold">
                {t("brand.name")} <span className="font-normal opacity-80">{t("brand.demo")}</span>
              </span>
              <span className="block text-xs opacity-80">{t("nav.conference")}</span>
            </span>
          </Link>
          <VersionSwitch />
        </div>
      </header>
      <Tabs />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-6">
        <p className="mb-4 text-xs text-muted">{t("header.timeZone")}</p>
        {children}
      </main>
      <footer className="bg-band-deep px-4 py-4 text-xs text-white/80 md:px-6">
        <div className="mx-auto max-w-5xl">
          <p>{t("footer.demo")}</p>
          <p>{t("footer.source")}</p>
        </div>
      </footer>
    </div>
  );
}
