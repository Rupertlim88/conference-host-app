"use client";
// The frame gives every page the header, the navigation, the footer and the switch between their site and our version.
import { CalendarDays, Home, Layers, Search, Star, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";

type Version = "theirs" | "ours";
const KEY = "apha-demo-version";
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

/** Which version the visitor is looking at: APHA's site as it is, or our version of it. */
export function useVersion(): Version {
  return useSyncExternalStore(subscribe, readVersion, () => "theirs");
}

const NAV = [
  { href: "/", key: "home", icon: Home },
  { href: "/days", key: "days", icon: CalendarDays },
  { href: "/programs", key: "programs", icon: Layers },
  { href: "/search", key: "search", icon: Search },
  { href: "/people", key: "people", icon: Users },
  { href: "/my-schedule", key: "mySchedule", icon: Star },
] as const;

function NavLinks() {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {NAV.map(({ href, key, icon: Icon }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              className={`flex items-center gap-3 rounded px-3 py-2 text-sm ${active ? "bg-wash font-semibold text-brand-dark" : "text-ink"}`}
            >
              <Icon className="size-4 text-brand" aria-hidden />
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
      <span className={`px-3 py-1.5 ${ours ? "text-muted" : "bg-brand text-white"}`}>{t("theirs")}</span>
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
        <div className="bg-brand text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-3 text-white hover:no-underline">
              <span className="grid size-10 place-items-center rounded bg-white text-sm font-black text-brand" aria-hidden>
                PH
              </span>
              <span className="text-lg font-semibold">{t("appName")}</span>
            </Link>
            <div className="ml-auto text-right text-xs leading-snug sm:text-sm">
              <p className="font-bold uppercase tracking-wide">{t("meeting")}</p>
              <p>{t("where")}</p>
            </div>
          </div>
        </div>
        <div className="h-1.5 bg-sun" />
        <div className="border-b border-line">
          <div className="mx-auto flex max-w-6xl items-center justify-end gap-3 px-4 py-2">
            <span className="text-xs text-muted">{t("view")}</span>
            <VersionSwitch />
          </div>
          {ours && <p className="bg-gold/10 px-4 py-1.5 text-center text-xs font-semibold text-gold">{t("oursNotice")}</p>}
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl flex-1 md:flex">
        <nav aria-label={t("menu")} className="hidden w-60 shrink-0 border-r border-line p-4 md:block">
          <NavLinks />
        </nav>
        <details className="border-b border-line px-4 py-2 md:hidden">
          <summary className="cursor-pointer text-sm font-semibold text-brand-dark">{t("menu")}</summary>
          <div className="py-2">
            <NavLinks />
          </div>
        </details>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
      <footer className="border-t border-line bg-wash">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted">
          <p>{t("footer")}</p>
          <a href="https://apha.confex.com/apha/2026/meetingapp.cgi" target="_blank" rel="noreferrer">
            {t("source")}
          </a>
        </div>
      </footer>
    </div>
  );
}
