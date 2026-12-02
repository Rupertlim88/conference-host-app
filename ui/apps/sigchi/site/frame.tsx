"use client";

// Every page sits in one frame: a side menu, a header with the version switch, and a footer.

import { CalendarCheck, CalendarDays, House, Layers, Menu, Search, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

const VERSION_KEY = "program-compass-version";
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
      <span className={`rounded-full px-2 py-1 font-semibold ${ours ? "bg-gold text-gold-ink" : "bg-page text-muted"}`}>
        {t("showing", { name: now })}
      </span>
      <button
        type="button"
        onClick={() => saveVersion(!ours)}
        className="rounded-md border border-gold px-2 py-1 font-semibold text-ink hover:bg-gold/20"
      >
        {t("switchTo", { name: next })}
      </button>
    </div>
  );
}

const LINKS = [
  { href: "/", key: "home", Icon: House },
  { href: "/program", key: "program", Icon: CalendarDays },
  { href: "/types", key: "types", Icon: Layers },
  { href: "/people", key: "people", Icon: Users },
  { href: "/search", key: "search", Icon: Search },
  { href: "/my-schedule", key: "mySchedule", Icon: CalendarCheck },
] as const;

function Brand() {
  const t = useTranslations("brand");
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-wide">
      <svg viewBox="0 0 64 64" aria-hidden className="size-7 shrink-0">
        <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" strokeWidth="5" />
        <path d="M32 13 39 32 32 51 25 32Z" fill="#3b7ddd" />
      </svg>
      <span>
        {t("name")} <span className="font-normal opacity-80">{t("demo")}</span>
      </span>
    </Link>
  );
}

function NavLinks() {
  const t = useTranslations("nav");
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  return (
    <nav aria-label={t("label")} className="flex flex-col py-2">
      {LINKS.map(({ href, key, Icon }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-3 border-l-4 px-5 py-3 text-sm ${
            active(href) ? "border-accent bg-rail-active text-white" : "border-transparent text-rail-text hover:bg-rail-active/60"
          }`}
        >
          <Icon className="size-5" aria-hidden />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}

function ConferenceBadge() {
  const t = useTranslations("nav");
  return (
    <div className="mx-4 my-3 rounded-lg bg-rail-active px-3 py-2">
      <p className="font-semibold text-white">{t("conference")}</p>
      <p className="text-xs text-rail-text">{t("place")}</p>
    </div>
  );
}

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations();
  const path = usePathname();
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-64 shrink-0 bg-rail text-rail-text md:block">
        <div className="sticky top-0">
          <div className="px-5 py-5 text-white">
            <Brand />
          </div>
          <ConferenceBadge />
          <NavLinks />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-line bg-white">
          <div className="flex items-center justify-between gap-3 bg-rail px-4 py-3 text-white md:hidden">
            <Brand />
          </div>
          <details key={path} className="bg-rail text-rail-text md:hidden">
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-2 text-sm">
              <Menu className="size-4" aria-hidden />
              {t("nav.menu")}
            </summary>
            <ConferenceBadge />
            <NavLinks />
          </details>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-8">
            <p className="text-xs text-muted">{t("header.timeZone")}</p>
            <VersionSwitch />
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-8">{children}</main>
        <footer className="border-t border-line bg-white px-4 py-4 text-xs text-muted md:px-8">
          <p>{t("footer.demo")}</p>
          <p>{t("footer.source")}</p>
        </footer>
      </div>
    </div>
  );
}
