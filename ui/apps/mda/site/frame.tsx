"use client";
// The frame gives every page the header, the navigation, the footer and the switch between their site and our version.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";

type Version = "theirs" | "ours";
const KEY = "mda-demo-version";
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

/** Which version the visitor is looking at: MDA's site as it is, or our version of it. */
export function useVersion(): Version {
  return useSyncExternalStore(subscribe, readVersion, () => "theirs");
}

const NAV = [
  { href: "/", key: "home" },
  { href: "/agenda", key: "agenda" },
  { href: "/tracks", key: "tracks" },
  { href: "/library", key: "library" },
  { href: "/speakers", key: "speakers" },
  { href: "/my-agenda", key: "myAgenda" },
] as const;

function NavLinks() {
  const t = useTranslations("nav");
  const path = usePathname();
  return (
    <ul className="flex flex-col gap-1 md:flex-row md:gap-5">
      {NAV.map(({ href, key }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <li key={href}>
            <Link href={href} className={`block py-1 text-sm font-semibold ${active ? "text-plum underline" : "text-plum"}`}>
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
      <span className={`px-3 py-1.5 ${ours ? "text-muted" : "bg-plum text-white"}`}>{t("theirs")}</span>
      <span className={`px-3 py-1.5 ${ours ? "bg-gold text-white" : "text-muted"}`}>{t("ours")}</span>
    </button>
  );
}

export function Frame({ children }: { children: ReactNode }) {
  const t = useTranslations("frame");
  const ours = useVersion() === "ours";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-3 hover:no-underline">
            <span className="grid size-10 place-items-center rounded-md bg-gradient-to-br from-plum to-mint text-sm font-black text-white" aria-hidden>
              NM
            </span>
            <span className="border-l-2 border-plum/40 pl-3 text-sm font-bold uppercase leading-tight text-plum">{t("appName")}</span>
          </Link>
          <div className="ml-auto flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">{t("view")}</span>
              <VersionSwitch />
            </div>
            <nav aria-label={t("menu")} className="hidden md:block">
              <NavLinks />
            </nav>
          </div>
          <details className="w-full md:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-plum">{t("menu")}</summary>
            <NavLinks />
          </details>
        </div>
        {ours && <p className="bg-gold px-4 py-1.5 text-center text-xs font-semibold text-white">{t("oursNotice")}</p>}
      </header>
      <main className="w-full flex-1">{children}</main>
      <footer className="border-t border-line bg-wash">
        <div className="mx-auto max-w-7xl space-y-1 px-4 py-6 text-xs text-muted">
          <p>{t("footer")}</p>
          <a href="https://www.mdaconference.org/mda-conference-2026/agenda/" target="_blank" rel="noreferrer">
            {t("source")}
          </a>
        </div>
      </footer>
    </div>
  );
}

/** The purple band that opens each page, with its title. */
export function Band({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="bg-plum px-4 py-10 text-center text-white">
      <h1 className="text-3xl font-bold text-white sm:text-4xl">{title}</h1>
      {children && <div className="mx-auto mt-3 max-w-3xl text-sm text-white/90">{children}</div>}
    </section>
  );
}
