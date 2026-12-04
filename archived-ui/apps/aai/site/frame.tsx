"use client";
// Every page shares one frame: the header with the demo's name, the menu, the footer, and the switch between their site and our version.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore, type ReactNode } from "react";

const VERSION_KEY = "aai-demo:version";
const listeners = new Set<() => void>();
let oursNow: boolean | null = null;

function readOurs(): boolean {
  if (oursNow === null) {
    try {
      oursNow = window.localStorage.getItem(VERSION_KEY) === "ours";
    } catch {
      oursNow = false;
    }
  }
  return oursNow;
}

function setOurs(value: boolean) {
  oursNow = value;
  try {
    window.localStorage.setItem(VERSION_KEY, value ? "ours" : "theirs");
  } catch {
    // the choice still holds for this visit
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether the visitor is looking at our version rather than their site. */
export function useOurs(): boolean {
  return useSyncExternalStore(subscribe, readOurs, () => false);
}

function VersionSwitch() {
  const t = useTranslations("switch");
  const ours = useOurs();
  return (
    <button
      type="button"
      aria-pressed={ours}
      onClick={() => setOurs(!ours)}
      className={`rounded border-2 px-3 py-1.5 text-left text-xs leading-tight ${ours ? "border-gold bg-gold-soft text-neutral-800" : "border-indigo-brand bg-white text-indigo-brand"}`}
    >
      <span className="block font-bold">{ours ? t("ours") : t("theirs")}</span>
      <span className="block underline">{ours ? t("toTheirs") : t("toOurs")}</span>
    </button>
  );
}

const MENU = [
  { href: "/", key: "home" },
  { href: "/schedule", key: "schedule" },
  { href: "/tracks", key: "tracks" },
  { href: "/people", key: "people" },
  { href: "/search", key: "search" },
  { href: "/my-schedule", key: "mySchedule" },
] as const;

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isOn = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-4">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <span className="flex size-12 shrink-0 items-center justify-center rounded bg-ink text-lg font-black tracking-tight text-white outline-2 -outline-offset-6 outline-[#9ea3e0]">
              {t("site.mark")}
            </span>
            <span>
              <span className="block text-lg font-black uppercase tracking-tight text-ink sm:text-2xl">{t("site.name")}</span>
              <span className="hidden text-xs text-neutral-500 sm:block">{t("site.tagline")}</span>
            </span>
          </Link>
          <VersionSwitch />
        </div>
        <nav className="mx-auto max-w-6xl px-4">
          <button type="button" className="py-3 text-sm font-bold uppercase text-indigo-brand md:hidden" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? t("nav.close") : t("nav.menu")}
          </button>
          <ul className={`${menuOpen ? "flex" : "hidden"} flex-col pb-2 md:flex md:flex-row md:justify-end md:pb-0`}>
            {MENU.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block border-b-3 px-3 py-3 text-sm font-bold uppercase no-underline md:py-5 ${isOn(item.href) ? "border-coral text-ink" : "border-transparent text-indigo-brand hover:text-ink"}`}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer className="bg-ink text-sm text-white/90">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-6">
          <p>{t("site.footer")}</p>
          <p className="text-white/70">{t("site.source")}</p>
        </div>
      </footer>
    </div>
  );
}

export function NotFoundPage() {
  const t = useTranslations("notFound");
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-bold text-indigo-brand">{t("title")}</h1>
      <p>{t("body")}</p>
      <Link href="/">{t("home")}</Link>
    </div>
  );
}
