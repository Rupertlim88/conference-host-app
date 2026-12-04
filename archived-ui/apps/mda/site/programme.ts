// The sample programme gives the pages typed days, tracks, sessions and talks.
import data from "./programme/programme.json" with { type: "json" };

export interface Conference {
  id: string;
  name: string;
  edition: string;
  place: string;
  timeZone: string;
  days: string[];
  source: string;
}
export interface Track {
  id: string;
  title: string;
}
export interface Session {
  id: string;
  title: string;
  type: string;
  trackIds: string[];
  day: string;
  start: string;
  end: string;
  room: string;
  description: string | null;
}
export interface Author {
  name: string;
  affiliation: string;
}
export interface Talk {
  id: string;
  sessionId: string;
  title: string;
  authors: Author[];
  start: string;
  /** The author line as MDA's Abstract Library prints it, for a talk chosen from the abstracts. */
  byline: string | null;
  /** The poster or oral number, such as 12 M, from the Abstract Library. */
  code: string | null;
  /** The abstract's topic in the Abstract Library. */
  topic: string | null;
  /** The abstract's page in MDA's Abstract Library. */
  link: string | null;
  abstract: string | null;
}
export interface Programme {
  conference: Conference;
  tracks: Track[];
  sessions: Session[];
  talks: Talk[];
}

export const programme: Programme = data;

/** Midday on a conference day, for writing the day's date in the conference's time zone. */
export const dayDate = (day: string) => new Date(`${day}T18:00:00Z`);

const byStart = (a: { start: string }, b: { start: string }) => a.start.localeCompare(b.start);

export const session = (id: string) => programme.sessions.find((s) => s.id === id);
export const talk = (id: string) => programme.talks.find((t) => t.id === id);
export const track = (id: string) => programme.tracks.find((t) => t.id === id);
export const sessionsOn = (day: string) => programme.sessions.filter((s) => s.day === day).sort(byStart);
export const sessionsIn = (trackId: string) => programme.sessions.filter((s) => s.trackIds.includes(trackId)).sort(byStart);
export const talksIn = (sessionId: string) => programme.talks.filter((t) => t.sessionId === sessionId).sort(byStart);

/** Sessions grouped by their start time, in time order: the time blocks of a list of sessions. */
export function timeBlocks(sessions: Session[]): { start: string; sessions: Session[] }[] {
  const blocks = new Map<string, Session[]>();
  for (const s of [...sessions].sort(byStart)) blocks.set(s.start, [...(blocks.get(s.start) ?? []), s]);
  return [...blocks].map(([start, list]) => ({ start, sessions: list }));
}

/** Sessions and talks whose title, or whose talks' authors, hold every word of the query. */
export function search(query: string, limit = 50): { sessions: Session[]; talks: Talk[] } {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { sessions: [], talks: [] };
  const matches = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  return {
    sessions: programme.sessions.filter((s) => matches(s.title)).slice(0, limit),
    talks: programme.talks.filter((t) => matches([t.title, t.byline ?? "", ...t.authors.map((a) => a.name)].join(" "))).slice(0, limit),
  };
}

/** A person's surname, for sorting: the last word before the first comma of their name as published. */
export const surname = (name: string) => (name.split(",")[0] ?? name).trim().split(/\s+/).pop() ?? name;

/** Everyone named on a talk, with the talks they are on, sorted by surname. */
export function people(): { name: string; talks: Talk[] }[] {
  const byName = new Map<string, Talk[]>();
  for (const t of programme.talks) {
    for (const a of t.authors) {
      const talks = byName.get(a.name) ?? [];
      if (!talks.includes(t)) byName.set(a.name, [...talks, t]);
    }
  }
  return [...byName]
    .map(([name, talks]) => ({ name, talks }))
    .sort((a, b) => surname(a.name).localeCompare(surname(b.name)) || a.name.localeCompare(b.name));
}
