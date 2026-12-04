// The programme is read once, and handed out as typed days, session types, sessions, talks and people.

import raw from "./programme/programme.json" with { type: "json" };

export interface Person {
  name: string;
  affiliation: string | null;
}
export interface Track {
  id: string;
  name: string;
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
  authors: Person[];
  start: string;
  abstract: string | null;
}
export interface Author {
  name: string;
  affiliation: string | null;
  talkIds: string[];
}

const data = raw as {
  conference: { id: string; name: string; edition: string; timeZone: string; days: string[] };
  tracks: Track[];
  sessions: Session[];
  talks: Talk[];
};

export const conference = data.conference;
export const tracks = data.tracks;
export const sessions = [...data.sessions].sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));
export const talks = data.talks;

const sessionById = new Map(sessions.map((s) => [s.id, s]));
const talkById = new Map(talks.map((t) => [t.id, t]));

export const session = (id: string) => sessionById.get(id);
export const talk = (id: string) => talkById.get(id);
export const track = (id: string) => tracks.find((t) => t.id === id);
export const talksIn = (sessionId: string) => talks.filter((t) => t.sessionId === sessionId);
export const sessionsOn = (day: string) => sessions.filter((s) => s.day === day);
export const sessionsIn = (trackId: string) => sessions.filter((s) => s.trackIds.includes(trackId));

/** Everyone named on a talk, once each, sorted by name, with the talks they are named on. */
export const people: Author[] = (() => {
  const byName = new Map<string, Author>();
  for (const t of talks) {
    for (const a of t.authors) {
      const known = byName.get(a.name) ?? { name: a.name, affiliation: a.affiliation, talkIds: [] };
      known.talkIds.push(t.id);
      byName.set(a.name, known);
    }
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
})();

/** What a visitor's schedule needs to show a talk: its title, session and time. */
export const scheduleItems = () =>
  talks.map((t) => {
    const s = sessionById.get(t.sessionId)!;
    return { id: t.id, title: t.title, sessionTitle: s.title, day: s.day, start: s.start, end: s.end };
  });
export type ScheduleItem = ReturnType<typeof scheduleItems>[number];

/** Sessions, talks and people whose text holds every word of the query, ignoring case. */
export function search(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (...texts: (string | null)[]) => {
    const hay = texts.join(" ").toLowerCase();
    return words.length > 0 && words.every((w) => hay.includes(w));
  };
  return {
    sessions: sessions.filter((s) => matches(s.title, s.type)),
    talks: talks.filter((t) => matches(t.title, t.abstract, ...t.authors.map((a) => a.name))),
    people: people.filter((p) => matches(p.name, p.affiliation)),
  };
}
