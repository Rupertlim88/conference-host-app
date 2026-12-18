// Each of the site's five pages is made from AMS's published programme and your talk's matches.
import type {
  CalendarPage,
  CalendarTop,
  ConferencePage,
  ConferencesPage,
  SessionCard,
  SessionPage,
  SiteDay,
  SiteFrame,
  SiteMatch,
  TalkPage,
  TimeBlock,
} from "@repo/host-contracts";
import type { Published, PublishedSession, PublishedTalk, PublishedTalkDetail } from "@repo/host-store";

import type { YourMatch } from "./site-matches";

/** What every page is made from: the published programme, your talk's matches in the API's order, your talk, and
 *  whether the person asking may change the matches. */
export interface SiteData {
  published: Published;
  matches: YourMatch[];
  yourTalk: string | null;
  owner: boolean;
}

/** A session of five hours or more is an all-day service, such as a quiet room. */
const ALL_DAY_MINUTES = 300;
/** Two matched talks at least this far apart can both be seen. */
const APART_MINUTES = 15;

// The store gives every time on the meeting's clock, with its offset (2027-01-11T08:30:00-07:00).
const dateOf = (clock: string | null) => clock?.slice(0, 10) ?? null;
const timeOf = (clock: string | null) => clock?.slice(11, 16) ?? null;
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

const byNumber = (a: { number: string; title: string }, b: { number: string; title: string }) =>
  a.number.localeCompare(b.number, "en", { numeric: true }) || a.title.localeCompare(b.title);
/** Earliest first, with no date or time last, then by number. */
const byWhen = (a: { date: string | null; start: string | null; number: string; title: string }, b: typeof a) =>
  (a.date ?? "~").localeCompare(b.date ?? "~") || (a.start ?? "~").localeCompare(b.start ?? "~") || byNumber(a, b);
const uniqueSorted = (values: (string | null)[]) => [...new Set(values.filter((v): v is string => v !== null))].sort();

const CHAIR_ROLES = [/^chairs?$/, /^co-?chairs?$/, /^organi[sz]ers?$/];

/** The first chair AMS names for a session, and whether it names more: the chair first, then cochairs, then
 *  organisers; anyone else, such as a marketing contact, is not a chair. */
export function firstChair(chairs: string): { chair: string; coChairs: boolean } {
  const sections = chairs
    .split(/;\s*(?=[A-Za-z -]+:)/)
    .map((part) => /^([A-Za-z -]+):\s*(.*)$/s.exec(part.trim()))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ role: m[1]!.trim().toLowerCase(), people: m[2]! }));
  const names = (people: string) => people.split(/;\s*|\s+and\s+/).map((p) => p.split(",")[0]!.trim()).filter(Boolean);
  for (const role of CHAIR_ROLES) {
    const section = sections.find((s) => role.test(s.role));
    if (!section) continue;
    const chairsNamed = new Set(sections.filter((s) => CHAIR_ROLES.some((r) => r.test(s.role))).flatMap((s) => names(s.people)));
    const chair = names(section.people)[0] ?? "";
    return { chair, coChairs: chairsNamed.size > 1 };
  }
  return { chair: "", coChairs: false };
}

/** The programme and the matches, indexed once for the page being made. */
function view(data: SiteData) {
  const { published } = data;
  const sessions = new Map(published.sessions.map((s) => [s.id, s]));
  const talks = new Map(published.talks.map((t) => [t.id, t]));
  const sessionTalks = new Map<string, PublishedTalk[]>();
  const inOrder = [...published.talks].sort((a, b) => a.sort - b.sort || (a.start ?? "~").localeCompare(b.start ?? "~") || a.id.localeCompare(b.id));
  for (const t of inOrder) if (t.sessionId) sessionTalks.set(t.sessionId, [...(sessionTalks.get(t.sessionId) ?? []), t]);
  const talksOf = (sessionId: string) => sessionTalks.get(sessionId) ?? [];
  const sessionOf = (t: PublishedTalk) => (t.sessionId ? sessions.get(t.sessionId) : undefined);

  /** A talk's own time, or its session's when it has none. */
  const startOf = (t: PublishedTalk) => t.start ?? sessionOf(t)?.start ?? null;
  const talkDate = (t: PublishedTalk) => dateOf(startOf(t));
  /** The conferences a talk is in: its own, and its session's. */
  const conferencesOf = (t: PublishedTalk) => new Set([...t.trackIds, ...(sessionOf(t)?.trackIds ?? [])]);

  const matchOf = new Map<string, SiteMatch>();
  for (const m of data.matches) {
    const t = talks.get(m.talk);
    if (!t || matchOf.has(m.talk)) continue;
    matchOf.set(m.talk, {
      talk: t.id,
      number: t.number,
      title: t.title,
      sessionId: t.sessionId,
      date: talkDate(t),
      start: timeOf(startOf(t)),
      kind: m.kind,
      score: m.score,
      shared: m.shared,
      why: m.why,
    });
  }
  const yourTalk = data.yourTalk ? talks.get(data.yourTalk) : undefined;
  const frame: SiteFrame = {
    yourTalk: yourTalk ? { id: yourTalk.id, number: yourTalk.number, title: yourTalk.title, sessionId: yourTalk.sessionId } : null,
    held: matchOf.size,
    owner: data.owner,
  };
  const matchedTalks = [...matchOf.keys()].map((id) => talks.get(id)!);

  function card(s: PublishedSession): SessionCard {
    const own = talksOf(s.id);
    return {
      id: s.id,
      number: s.number,
      title: s.title,
      kind: s.kind,
      format: s.format,
      date: dateOf(s.start),
      start: timeOf(s.start),
      end: timeOf(s.end),
      room: s.room,
      talks: own.filter((t) => t.kind !== "break").length,
      ...firstChair(s.chairs),
      yours: own.some((t) => t.id === yourTalk?.id),
      matches: own.flatMap((t) => matchOf.get(t.id) ?? []),
    };
  }

  /** Sessions of the same start and end, earliest first, each block's sessions by number. */
  function blocksOf(list: PublishedSession[]): TimeBlock[] {
    const blocks = new Map<string, PublishedSession[]>();
    for (const s of list) {
      const key = `${timeOf(s.start)}|${timeOf(s.end)}`;
      blocks.set(key, [...(blocks.get(key) ?? []), s]);
    }
    return [...blocks.values()]
      .map((group) => ({ start: timeOf(group[0]!.start), end: timeOf(group[0]!.end), sessions: group.map(card).sort(byNumber) }))
      .sort((a, b) => (a.start ?? "~").localeCompare(b.start ?? "~") || (a.end ?? "~").localeCompare(b.end ?? "~"));
  }

  /** The days these sessions are on, each with how many of these matched talks it holds. */
  function daysOf(list: PublishedSession[], matched: PublishedTalk[]): SiteDay[] {
    return uniqueSorted(list.map((s) => dateOf(s.start))).map((date) => ({ date, matchedTalks: matched.filter((t) => talkDate(t) === date).length }));
  }

  /** The day asked for, when it is one of these; else the first holding a match, or the first; undefined when a day
   *  was asked for that is not one of these. */
  function chosenDay(days: SiteDay[], day: string | undefined): string | null | undefined {
    if (day !== undefined) return days.some((d) => d.date === day) ? day : undefined;
    return (days.find((d) => d.matchedTalks > 0) ?? days[0])?.date ?? null;
  }

  return { published, sessions, talksOf, sessionOf, startOf, talkDate, conferencesOf, matchOf, matchedTalks, yourTalk, frame, card, blocksOf, daysOf, chosenDay };
}

export function conferencesPage(data: SiteData): ConferencesPage {
  const v = view(data);
  return {
    frame: v.frame,
    conferences: v.published.tracks
      .filter((track) => track.listed)
      .map((track) => {
        const own = v.published.sessions.filter((s) => s.trackIds.includes(track.id));
        const days = uniqueSorted(own.map((s) => dateOf(s.start)));
        const matched = v.matchedTalks.filter((t) => v.conferencesOf(t).has(track.id));
        const matchedSessions = uniqueSorted(matched.map((t) => t.sessionId)).map((id) => v.card(v.sessions.get(id)!));
        return {
          id: track.id,
          title: track.title,
          firstDay: days[0] ?? null,
          lastDay: days.at(-1) ?? null,
          sessions: own.length,
          yours: v.yourTalk !== undefined && v.conferencesOf(v.yourTalk).has(track.id),
          matchedTalks: matched.length,
          matchedSessions: matchedSessions.sort(byWhen),
        };
      }),
  };
}

export function conferencePage(data: SiteData, id: string, day?: string): ConferencePage | null {
  const v = view(data);
  const track = v.published.tracks.find((t) => t.id === id);
  if (!track) return null;
  const own = v.published.sessions.filter((s) => s.trackIds.includes(id));
  const timed = own.filter((s) => s.start !== null);
  const untimed = own.filter((s) => s.start === null);
  const matched = v.matchedTalks.filter((t) => v.conferencesOf(t).has(id));
  const days = v.daysOf(timed, matched);
  const chosen = v.chosenDay(days, day);
  if (chosen === undefined) return null;
  const blocks = v.blocksOf(timed.filter((s) => dateOf(s.start) === chosen));
  if (untimed.length > 0) blocks.push({ start: null, end: null, sessions: untimed.map(v.card).sort(byNumber) });
  return {
    frame: v.frame,
    conference: {
      id,
      title: track.title,
      firstDay: days[0]?.date ?? null,
      lastDay: days.at(-1)?.date ?? null,
      matchedTalks: matched.length,
      firstMatch: matched.map((t) => v.matchOf.get(t.id)!).sort(byWhen)[0] ?? null,
    },
    days,
    day: chosen,
    blocks,
  };
}

export function sessionPage(data: SiteData, id: string): SessionPage | null {
  const v = view(data);
  const s = v.sessions.get(id);
  if (!s) return null;
  return {
    frame: v.frame,
    session: {
      ...v.card(s),
      building: s.building,
      chairs: s.chairs,
      conferences: v.published.tracks.filter((t) => s.trackIds.includes(t.id)).map((t) => ({ id: t.id, title: t.title })),
    },
    talks: v.talksOf(id).map((t) => ({
      id: t.id,
      number: t.number,
      title: t.title,
      kind: t.kind,
      start: timeOf(t.start),
      end: timeOf(t.end),
      presenter: t.presentingAuthor,
      yours: t.id === v.yourTalk?.id,
      match: v.matchOf.get(t.id) ?? null,
    })),
  };
}

export function talkPage(data: SiteData, detail: PublishedTalkDetail): TalkPage {
  const v = view(data);
  const session = v.sessionOf(detail);
  const trackIds = [...detail.trackIds, ...(session?.trackIds ?? [])];
  const conference = v.published.tracks.find((t) => t.id === trackIds.find((id) => v.published.tracks.some((t) => t.id === id)));
  return {
    frame: v.frame,
    talk: {
      id: detail.id,
      number: detail.number,
      title: detail.title,
      kind: detail.kind,
      date: v.talkDate(detail),
      start: timeOf(v.startOf(detail)),
      end: timeOf(detail.end ?? session?.end ?? null),
      room: detail.room || session?.room || "",
      building: detail.building || session?.building || "",
      abstract: detail.abstract,
      authorLine: detail.authorLine,
      affiliations: detail.affiliations,
      yours: detail.id === v.yourTalk?.id,
      session: session ? { id: session.id, number: session.number, title: session.title, kind: session.kind } : null,
      conference: conference ? { id: conference.id, title: conference.title } : null,
    },
    match: v.matchOf.get(detail.id) ?? null,
  };
}

/** Whether every two matched talks of two sessions start at least 15 minutes apart. */
const apart = (a: SiteMatch[], b: SiteMatch[]) =>
  a.every((x) => b.every((y) => x.start !== null && y.start !== null && Math.abs(minutesOf(x.start) - minutesOf(y.start)) >= APART_MINUTES));

export function calendarPage(data: SiteData, day?: string): CalendarPage | null {
  const v = view(data);
  const meeting = v.published.meeting;
  if (!meeting) return null;
  const timed = v.published.sessions.filter((s) => s.start !== null);
  const days = v.daysOf(timed, v.matchedTalks);
  const chosen = v.chosenDay(days, day);
  if (chosen === undefined) return null;
  const onDay = timed.filter((s) => dateOf(s.start) === chosen);
  const long = (s: PublishedSession) => s.end !== null && minutesOf(timeOf(s.end)!) - minutesOf(timeOf(s.start)!) >= ALL_DAY_MINUTES;
  const allDay = onDay
    .filter(long)
    .map(v.card)
    .sort((a, b) => Number(a.kind === "Event") - Number(b.kind === "Event") || (a.start ?? "").localeCompare(b.start ?? "") || a.title.localeCompare(b.title));
  const blocks = v.blocksOf(onDay.filter((s) => !long(s))).map((block) => {
    const top = block.sessions.filter((s) => s.matches.length > 0 || s.yours);
    const others = block.sessions.filter((s) => !top.includes(s));
    const withMatches = top.filter((s) => s.matches.length > 0);
    return {
      start: block.start!,
      end: block.end,
      top: top.map((card): CalendarTop => {
        const alsoMatching = withMatches.filter((s) => s !== card);
        return {
          card,
          sameTime:
            card.matches.length > 0 && alsoMatching.length > 0
              ? { sessions: alsoMatching.map((s) => ({ id: s.id, number: s.number, kind: s.kind })), apart: alsoMatching.every((s) => apart(card.matches, s.matches)) }
              : null,
        };
      }),
      others,
    };
  });
  return {
    frame: v.frame,
    meeting: { name: meeting.name, firstDay: meeting.startsOn, lastDay: meeting.endsOn, city: meeting.city },
    matchedTalks: v.matchedTalks.length,
    matchedSessions: uniqueSorted(v.matchedTalks.map((t) => t.sessionId)).length,
    days,
    day: chosen,
    allDay,
    blocks,
  };
}
