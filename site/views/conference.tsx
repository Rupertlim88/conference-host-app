// A conference's page shows its sessions one day at a time, with the days and sessions holding a match marked.
import Link from "next/link";
import type { ConferencePage, TimeBlock } from "@repo/host-contracts";

import { dateLong, day, days, time, timeSpan } from "./clock";
import { DayChips, plural, SessionCardView } from "./marks";
import { Shell } from "./shell";

/** Sessions of the same start and end, under their times. */
function Block({ block }: { block: TimeBlock }) {
  const shown = block.sessions.filter((s) => s.kind !== "Break").length;
  return (
    <section className="block">
      <h3>
        <span>{block.start === null ? "Time not set" : timeSpan(block.start, block.end)}</span>
        {shown > 1 && <span className="n">{plural(shown, "session")}</span>}
      </h3>
      {block.sessions.map((s) => (
        <SessionCardView key={s.id} card={s} />
      ))}
    </section>
  );
}

export function ConferenceView({ page }: { page: ConferencePage }) {
  const { conference: c, frame } = page;
  const first = c.firstMatch;
  return (
    <Shell owner={frame.owner} current="conferences">
      <Link prefetch={false} className="back" href="/">
        ‹ Conferences and Symposia
      </Link>
      <section className="ticket">
        <h1>{c.title}</h1>
        <p className="sub-info">{c.firstDay ? `${days(c.firstDay, c.lastDay)} · AMS 2027, Denver` : "AMS 2027, Denver"}</p>
        {first ? (
          <Link prefetch={false} className="hot-line" href={`/talks/${first.talk}`}>
            <span className="dot" aria-hidden="true" />
            <b>
              {plural(c.matchedTalks, "talk")} {c.matchedTalks === 1 ? "matches" : "match"} yours
            </b>
            {first.date && first.start ? ` · ${day(first.date)}, ${time(first.start)}` : ""}
            <em>Show ›</em>
          </Link>
        ) : (
          frame.yourTalk && <p className="cold-line">No talk here matches yours.</p>
        )}
      </section>
      <DayChips days={page.days} chosen={page.day} href={(d) => `/conferences/${c.id}?day=${d}`} />
      {page.day && <h2 className="date">{dateLong(page.day)}</h2>}
      {page.blocks.map((b) => (
        <Block key={`${b.start}|${b.end}`} block={b} />
      ))}
      {page.blocks.length === 0 && <p className="note">This conference has no sessions with a published time.</p>}
    </Shell>
  );
}
