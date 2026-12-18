// A session or talk that matches your talk is marked the same way on every page.
import Link from "next/link";
import type { SessionCard, SiteDay, SiteMatch } from "@repo/host-contracts";

import { dayChip, day as dayShort, time, timeSpan } from "./clock";

/** 1 talk, 2 talks. */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What a match shares with your talk, in words: the same question, the same method, or both. */
export function sharedWords(shared: SiteMatch["shared"]): string {
  const intent = shared.includes("intent");
  const technique = shared.includes("technique");
  return intent && technique ? "Same question and method" : intent ? "Same question" : "Same method";
}

/** A matched talk, opened: its number and title, linking to its page, what it shares with yours, and why the two
 *  meet, in the conference API's words. */
export function MatchDetail({ match }: { match: SiteMatch }) {
  return (
    <div className="match">
      <Link prefetch={false} className="match-title" href={`/talks/${match.talk}`}>
        {match.number && <span className="code">{match.number}</span>} {match.title}
      </Link>
      <p className="facts">
        <span className="rel">{sharedWords(match.shared)}</span>
        {match.kind === "unexpected" && <span>Unexpected link</span>}
        {match.date && match.start && <span>{`${dayShort(match.date)}, ${time(match.start)}`}</span>}
      </p>
      <p className="why">{match.why}</p>
    </div>
  );
}

/** The line under a card: which of its talks match yours and when, opening to each matched talk and why. */
export function MatchLine({ matches }: { matches: SiteMatch[] }) {
  const [first] = matches;
  if (!first) return null;
  const name = first.number || "A talk";
  const label = matches.length === 1 ? `${name} matches yours` : `${name} and ${matches.length - 1} more match yours`;
  return (
    <details className="tuck">
      <summary>
        <span className="dot" aria-hidden="true" />
        {first.start && <b>{time(first.start)}</b>} {label}
        <em>Why ›</em>
      </summary>
      <div className="tuck-open">
        {matches.map((m) => (
          <MatchDetail key={m.talk} match={m} />
        ))}
      </div>
    </details>
  );
}

/** The card's one line of facts: when (if asked), where, how many talks, and its chair. */
function cardFacts(card: SessionCard, when: boolean): string {
  const chair = card.chair && (card.coChairs ? `${card.chair} and co-chairs` : card.chair);
  const at = when && card.date ? `${dayShort(card.date)}, ${timeSpan(card.start, card.end)}` : "";
  return [at, card.room, card.talks > 0 ? plural(card.talks, "talk") : "", chair].filter(Boolean).join(" · ");
}

/** A session as a card, linking to its page; orange-edged with its match line when it holds a match, and marked when
 *  it holds your talk. A break is a quiet line. */
export function SessionCardView({ card, when = false }: { card: SessionCard; when?: boolean }) {
  if (card.kind === "Break") {
    return (
      <p className="quiet">
        {card.title}
        {when && card.date ? ` · ${dayShort(card.date)}, ${timeSpan(card.start, card.end)}` : ""}
      </p>
    );
  }
  const hot = card.matches.length > 0;
  return (
    <div className="stack">
      <Link prefetch={false} className={hot ? "card hot" : "card"} href={`/sessions/${card.id}`}>
        <span className="eb">
          {card.number && <span className="code">{card.number}</span>} {card.kind}
        </span>
        <span className="tt">{card.title}</span>
        <span className="inf">{cardFacts(card, when)}</span>
        {card.yours && <span className="own">Your talk</span>}
      </Link>
      <MatchLine matches={card.matches} />
    </div>
  );
}

/** The days to choose from, the chosen one dark, those holding a match marked with how many. */
export function DayChips({ days, chosen, href }: { days: SiteDay[]; chosen: string | null; href: (date: string) => string }) {
  return (
    <nav className="chips" aria-label="Days">
      {days.map((d) => {
        const chip = dayChip(d.date);
        const now = d.date === chosen;
        const className = ["chip", now ? "now" : "", d.matchedTalks > 0 ? "hot" : ""].filter(Boolean).join(" ");
        return (
          <Link prefetch={false} key={d.date} className={className} aria-current={now ? "page" : undefined} href={href(d.date)}>
            {d.matchedTalks > 0 && (
              <span className="badge" aria-label={`${plural(d.matchedTalks, "match", "matches")}`}>
                {d.matchedTalks}
              </span>
            )}
            <span>{chip.weekday}</span>
            <b>{chip.date}</b>
          </Link>
        );
      })}
    </nav>
  );
}
