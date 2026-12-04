// The programme reader gives the pages typed days, session types, sessions and talks.
import raw from "./programme/programme.json" with { type: "json" };

export interface Author {
  name: string;
  affiliation: string | null;
}

/** A kind of session, as the programme labels each one; only some kinds hold talks. */
export interface Track {
  id: string;
  name: string;
  description: string;
  hasTalks: boolean;
}

export interface Session {
  id: string;
  title: string;
  type: string;
  trackIds: string[];
  day: string;
  start: string;
  end: string;
  room: string | null;
}

export interface Talk {
  id: string;
  sessionId: string;
  title: string;
  authors: Author[];
  start: string | null;
  abstract: string | null;
}

export interface Conference {
  id: string;
  name: string;
  edition: string;
  place: string;
  dates: string;
  host: string;
  timeZone: string;
  utcOffset: string;
  days: string[];
  sources: string[];
}

interface Programme {
  conference: Conference;
  tracks: Track[];
  sessions: Session[];
  talks: Talk[];
}

const programme: Programme = raw;

export const { conference, tracks, sessions, talks } = programme;

/** Noon on a conference day, in the conference's own time zone, for formatting the day's name. */
export const dayDate = (day: string) =>
  new Date(`${day}T12:00:00${conference.utcOffset}`);

export const sessionById = (id: string) => sessions.find((s) => s.id === id);
export const talkById = (id: string) => talks.find((t) => t.id === id);
export const trackById = (id: string) => tracks.find((t) => t.id === id);

export const talksOf = (sessionId: string) =>
  talks.filter((t) => t.sessionId === sessionId);
export const sessionsOn = (day: string) =>
  sessions.filter((s) => s.day === day);
export const sessionsIn = (trackId: string) =>
  sessions.filter((s) => s.trackIds.includes(trackId));

/** A day's sessions in time blocks: sessions with the same start and end share a block, earliest first. */
export function blocksOn(day: string) {
  const blocks = new Map<
    string,
    { start: string; end: string; sessions: Session[] }
  >();
  for (const session of sessionsOn(day)) {
    const key = `${session.start}|${session.end}`;
    const block = blocks.get(key) ?? {
      start: session.start,
      end: session.end,
      sessions: [],
    };
    block.sessions.push(session);
    blocks.set(key, block);
  }
  return [...blocks.values()].sort(
    (a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end),
  );
}

/** Every presenter, alphabetically by family name, with the talks they give. */
export function speakers() {
  const byName = new Map<
    string,
    { name: string; affiliation: string | null; talks: Talk[] }
  >();
  for (const talk of talks) {
    for (const author of talk.authors) {
      const entry = byName.get(author.name) ?? {
        name: author.name,
        affiliation: author.affiliation,
        talks: [],
      };
      entry.talks.push(talk);
      byName.set(author.name, entry);
    }
  }
  const family = (name: string) => name.split(" ").at(-1) ?? name;
  return [...byName.values()].sort(
    (a, b) =>
      family(a.name).localeCompare(family(b.name)) ||
      a.name.localeCompare(b.name),
  );
}

/** The talks and sessions whose words contain every word of the query, ignoring case and accents. */
export function search(query: string) {
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return { sessions: [], talks: [] };
  const matches = (text: string) => words.every((w) => fold(text).includes(w));
  return {
    sessions: sessions.filter((s) =>
      matches([s.title, s.type, s.room ?? ""].join(" ")),
    ),
    talks: talks.filter((t) =>
      matches(
        [
          t.title,
          t.abstract ?? "",
          ...t.authors.map((a) => `${a.name} ${a.affiliation ?? ""}`),
        ].join(" "),
      ),
    ),
  };
}
