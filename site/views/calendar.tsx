// The Meeting Calendar shows every session of the meeting one day at a time, the sessions holding a match first.
import Link from "next/link";
import type { CalendarPage, CalendarTop, SessionCard } from "@repo/host-contracts";

import { dateLong, day, days, timeSpan } from "./clock";
import { DayChips, plural, SessionCardView } from "./marks";
import { Shell } from "./shell";

/** More than this many other sessions in a block fold away under one line. */
const OTHERS_SHOWN = 3;

/** Another session in the block also holds a match: whether their matched talks start at least 15 minutes apart. */
function SameTime({ sameTime }: { sameTime: NonNullable<CalendarTop["sameTime"]> }) {
  const names = sameTime.sessions.map((s) => s.number || s.kind);
  const who = names.length === 1 ? `${names[0]} also matches` : `${names.slice(0, -1).join(", ")} and ${names.at(-1)} also match`;
  const when = sameTime.apart
    ? "the matched talks start at least 15 minutes apart."
    : "the matched talks start within 15 minutes of each other.";
  return <p className="same-time">{`${who} at this time; ${when}`}</p>;
}

/** A session the block does not put first: one quiet row. */
function Row({ card }: { card: SessionCard }) {
  if (card.kind === "Break") return <p className="quiet">{card.title}</p>;
  return (
    <Link prefetch={false} className="row" href={`/sessions/${card.id}`}>
      <span className="eb">
        {card.number && <span className="code">{card.number}</span>} {card.kind}
      </span>
      <span className="tt">{card.title}</span>
      {card.room && <span className="room">{card.room}</span>}
    </Link>
  );
}

export function CalendarView({ page }: { page: CalendarPage }) {
  const { meeting, frame } = page;
  const matchedDays = page.days.filter((d) => d.matchedTalks > 0).map((d) => `${day(d.date)}: ${d.matchedTalks}`);
  return (
    <Shell owner={frame.owner} current="calendar">
      <section className="ticket">
        <p className="eb">{meeting.name}</p>
        <h1>Meeting Calendar</h1>
        <p className="sub-info">{`${days(meeting.firstDay, meeting.lastDay)} ${meeting.lastDay.slice(0, 4)} · ${meeting.city}`}</p>
        {page.matchedTalks > 0 ? (
          <p className="hot-line">
            <span className="dot" aria-hidden="true" />
            <b>
              {plural(page.matchedTalks, "talk")} in {plural(page.matchedSessions, "session")}{" "}
              {page.matchedTalks === 1 ? "matches" : "match"} yours
            </b>
            {` · ${matchedDays.join(", ")}`}
          </p>
        ) : (
          <p className="cold-line">{frame.yourTalk ? "No talk matches yours." : "No matches are saved yet."}</p>
        )}
      </section>
      <DayChips days={page.days} chosen={page.day} href={(d) => `/calendar?day=${d}`} />
      {page.day && <h2 className="date">{dateLong(page.day)}</h2>}
      {page.allDay.length > 0 && (
        <details className="fold">
          <summary>
            <b>All day</b>{" "}
            <span>
              {page.allDay.slice(0, OTHERS_SHOWN).map((s) => s.title).join(", ")}
              {page.allDay.length > OTHERS_SHOWN ? ` and ${page.allDay.length - OTHERS_SHOWN} more` : ""}
            </span>
          </summary>
          <div className="fold-open">
            {page.allDay.map((s) => (
              <SessionCardView key={s.id} card={s} when />
            ))}
          </div>
        </details>
      )}
      {page.blocks.map((b) => {
        const all = b.top.length + b.others.length;
        return (
          <section key={`${b.start}|${b.end}`} className="block">
            <h3>
              <span>{timeSpan(b.start, b.end)}</span>
              {all > 1 && <span className="n">{plural(all, "session")}</span>}
            </h3>
            {b.top.map((t) => (
              <div key={t.card.id}>
                <SessionCardView card={t.card} />
                {t.sameTime && <SameTime sameTime={t.sameTime} />}
              </div>
            ))}
            {b.others.length > OTHERS_SHOWN ? (
              <details className="fold more">
                <summary>{`${b.others.length} more in this block`}</summary>
                <div className="fold-open">
                  {b.others.map((s) => (
                    <Row key={s.id} card={s} />
                  ))}
                </div>
              </details>
            ) : (
              b.others.map((s) => <Row key={s.id} card={s} />)
            )}
          </section>
        );
      })}
    </Shell>
  );
}
