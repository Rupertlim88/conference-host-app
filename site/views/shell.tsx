// Every page sits in one frame: the meeting's name, the meeting's clock, signing out, the menu and AMS's credit.
import Link from "next/link";
import type { ReactNode } from "react";

/** The page of the menu a page belongs to. */
export type Place = "conferences" | "calendar" | "matches" | null;

const PLACES = [
  { id: "conferences", href: "/", label: "Conferences and Symposia", icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z", owners: false },
  { id: "calendar", href: "/calendar", label: "Meeting Calendar", icon: "M4 6h16v14H4zM4 10h16M9 3v5M15 3v5", owners: false },
  { id: "matches", href: "/matches", label: "Matches", icon: "M6 12a3 3 0 1 0 0-.01M18 6a3 3 0 1 0 0-.01M18 18a3 3 0 1 0 0-.01M8.6 10.6l6.8-3.2M8.6 13.4l6.8 3.2", owners: true },
] as const;

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function Menu({ owner, current }: { owner: boolean; current: Place }) {
  return (
    <ul>
      {PLACES.filter((p) => owner || !p.owners).map((p) => (
        <li key={p.id}>
          <Link aria-current={p.id === current ? "page" : undefined} href={p.href}>
            <Icon d={p.icon} />
            {p.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The frame around every page. On a narrow screen the menu opens from the top bar, without script. */
export function Shell({ owner, current, children }: { owner: boolean; current: Place; children: ReactNode }) {
  return (
    <div className="site">
      <header className="top">
        <details className="menu-narrow">
          <summary aria-label="Menu">
            <Icon d="M4 7h16M4 12h16M4 17h16" />
          </summary>
          <nav aria-label="Pages">
            <Menu owner={owner} current={current} />
          </nav>
        </details>
        <Link prefetch={false} className="brand" href="/">
          <b>AMS 2027</b> <span>107th Annual Meeting · Denver</span>
        </Link>
        <span className="mst" title="Times are the meeting's clock: Mountain Standard Time">
          MST
        </span>
        <form method="post" action="/api/sign-out">
          <button type="submit" className="text-button">
            Sign out
          </button>
        </form>
      </header>
      <div className="body">
        <nav className="side" aria-label="Pages">
          <Menu owner={owner} current={current} />
        </nav>
        <main className="page">
          {children}
          <footer className="credit">
            Programme © American Meteorological Society, from the public programme of its 107th Annual Meeting. The
            matches come from the conference API. Times are the meeting&apos;s clock, MST.
          </footer>
        </main>
      </div>
    </div>
  );
}
