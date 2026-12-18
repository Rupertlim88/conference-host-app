// The first page lists the conferences and symposia, and marks those that hold a talk matching yours.
import Link from "next/link";
import type { ConferencesPage } from "@repo/host-contracts";

import { days } from "./clock";
import { plural, SessionCardView } from "./marks";
import { Shell } from "./shell";

type Conference = ConferencesPage["conferences"][number];

function ConferenceCard({ conference: c }: { conference: Conference }) {
  const hot = c.matchedTalks > 0;
  const facts = [c.firstDay && days(c.firstDay, c.lastDay), plural(c.sessions, "session")].filter(Boolean).join(" · ");
  return (
    <div className="stack">
      <Link prefetch={false} className={hot ? "card hot" : "card"} href={`/conferences/${c.id}`}>
        <span className="tt">{c.title}</span>
        <span className="inf">{facts}</span>
        {c.yours && <span className="own">Your talk is here</span>}
      </Link>
      {hot && (
        <details className="tuck">
          <summary>
            <span className="dot" aria-hidden="true" />
            <b>
              {plural(c.matchedTalks, "talk")} in {plural(c.matchedSessions.length, "session")}{" "}
              {c.matchedTalks === 1 ? "matches" : "match"} yours
            </b>
            <em>Show ›</em>
          </summary>
          <div className="tuck-open">
            {c.matchedSessions.map((s) => (
              <SessionCardView key={s.id} card={s} when />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function ConferencesView({ page }: { page: ConferencesPage }) {
  const matching = page.conferences.filter((c) => c.matchedTalks > 0).length;
  return (
    <Shell owner={page.frame.owner} current="conferences">
      <div className="head">
        <h1>Conferences and Symposia</h1>
        {page.frame.yourTalk && (
          <span className="cnt">
            <span className="dot" aria-hidden="true" />
            {plural(matching, "conference")} {matching === 1 ? "matches" : "match"} your talk
          </span>
        )}
      </div>
      {page.frame.yourTalk ? (
        <p className="your-talk">
          Your talk: <Link prefetch={false} href={`/talks/${page.frame.yourTalk.id}`}>{page.frame.yourTalk.title}</Link>
        </p>
      ) : (
        <p className="note">
          No matches are saved yet{page.frame.owner ? <>: <Link prefetch={false} href="/matches">add them</Link></> : ""}.
        </p>
      )}
      <ul className="list">
        {page.conferences.map((c) => (
          <li key={c.id}>
            <ConferenceCard conference={c} />
          </li>
        ))}
      </ul>
    </Shell>
  );
}
