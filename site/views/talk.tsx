// A talk's page shows its time, place and abstract, and, when it matches yours, why.
import Link from "next/link";
import type { TalkPage } from "@repo/host-contracts";

import { dateLong, timeSpan } from "./clock";
import { sharedWords } from "./marks";
import { Shell } from "./shell";

export function TalkView({ page }: { page: TalkPage }) {
  const { talk: t, match, frame } = page;
  const place = t.room ? (t.building ? `${t.room} (${t.building})` : t.room) : t.building || "Place not set";
  const paragraphs = t.abstract.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <Shell owner={frame.owner} current={t.conference ? "conferences" : "calendar"}>
      {t.session && (
        <Link prefetch={false} className="back" href={`/sessions/${t.session.id}`}>
          ‹ {t.session.number ? `${t.session.number} ` : ""}
          {t.session.title}
        </Link>
      )}
      <h1 className="talk-title">
        {t.number ? `${t.number} – ` : ""}
        {t.title}
      </h1>
      {t.yours && <span className="own">Your talk</span>}
      <ul className="facts-box">
        <li>{t.date ? dateLong(t.date) : "Date not set"}</li>
        <li>{timeSpan(t.start, t.end)}</li>
        <li>{place}</li>
      </ul>
      {match && frame.yourTalk && (
        <section className="related" aria-label="Why it matches your talk">
          <p className="eb">
            <span className="dot" aria-hidden="true" />
            Related to your talk
          </p>
          <Link prefetch={false} className="ttl" href={`/talks/${frame.yourTalk.id}`}>
            {frame.yourTalk.title}
          </Link>
          <p className="facts">
            <span className="rel">{sharedWords(match.shared)}</span>
            {match.kind === "unexpected" && <span>Unexpected link</span>}
          </p>
          <p className="why">{match.why}</p>
        </section>
      )}
      <h2 className="section">Abstract</h2>
      {paragraphs.length > 0 ? (
        paragraphs.map((p, i) => (
          <p key={i} className="abstract">
            {p}
          </p>
        ))
      ) : (
        <p className="note">AMS published no abstract for this entry.</p>
      )}
      {(t.authorLine || t.affiliations.length > 0) && (
        <>
          <h2 className="section">Authors</h2>
          {t.authorLine && <p className="authors">{t.authorLine}</p>}
          {t.affiliations.length > 0 && (
            <ul className="affiliations">
              {t.affiliations.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          )}
        </>
      )}
      {t.conference && (
        <p className="note">
          Part of <Link prefetch={false} href={`/conferences/${t.conference.id}${t.date ? `?day=${t.date}` : ""}`}>{t.conference.title}</Link>
        </p>
      )}
    </Shell>
  );
}
