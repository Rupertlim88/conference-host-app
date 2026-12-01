// The sample programme is read once, typed, and looked up by day, group, session, talk and person.
import data from "./programme/programme.json" with { type: "json" };

export interface Person {
  name: string;
  affiliation: string;
}
export interface Session {
  id: string;
  title: string;
  type: string;
  trackIds: string[];
  registrationTypeIds: string[];
  day: string;
  start: string;
  end: string;
  room: string;
  people: Person[];
  description: string | null;
}
export interface Talk {
  id: string;
  sessionId: string;
  title: string;
  authors: Person[];
  start: string;
  abstract: string | null;
}
export interface Group {
  id: string;
  name: string;
}
export type Grouping = "types" | "sections" | "registration";
export interface Speaker extends Person {
  entries: { href: string; title: string }[];
}

export const conference = data.conference;
export const types: Group[] = data.types;
export const tracks: Group[] = data.tracks;
export const registrationTypes: Group[] = data.registrationTypes;
export const sessions: Session[] = data.sessions;
export const talks: Talk[] = data.talks;
export const exhibitors: { id: string; name: string; branded: boolean }[] = data.exhibitors;

const sessionById = new Map(sessions.map((s) => [s.id, s]));
const talkById = new Map(talks.map((t) => [t.id, t]));
const byStart = (a: { start: string }, b: { start: string }) => a.start.localeCompare(b.start);

export const session = (id: string) => sessionById.get(id);
export const talk = (id: string) => talkById.get(id);
export const talksOf = (sessionId: string) => talks.filter((t) => t.sessionId === sessionId).sort(byStart);
export const sessionsOn = (day: string) => sessions.filter((s) => s.day === day).sort(byStart);

/** A day as a moment at its noon in Chicago, for formatting its name. */
export const noonOf = (day: string) => new Date(`${day}T12:00:00-06:00`);

const GROUPINGS: Record<Grouping, { groups: Group[]; holds: (s: Session, id: string) => boolean }> = {
  types: { groups: types, holds: (s, id) => s.type === id },
  sections: { groups: tracks, holds: (s, id) => s.trackIds.includes(id) },
  registration: { groups: registrationTypes, holds: (s, id) => s.registrationTypeIds.includes(id) },
};
export const groupsOf = (grouping: Grouping) => GROUPINGS[grouping].groups;
export const groupOf = (grouping: Grouping, id: string) => GROUPINGS[grouping].groups.find((g) => g.id === id);
export const sessionsInGroup = (grouping: Grouping, id: string) =>
  sessions.filter((s) => GROUPINGS[grouping].holds(s, id)).sort(byStart);
export const typeName = (id: string) => types.find((t) => t.id === id)?.name ?? id;

/** A time block: a start time at which two or more sessions begin, so an attendee has to choose. */
export function timeBlocks() {
  const starts = new Map<string, Session[]>();
  for (const s of [...sessions].sort(byStart)) starts.set(s.start, [...(starts.get(s.start) ?? []), s]);
  return [...starts].filter(([, list]) => list.length >= 2).map(([start, list]) => ({ start, sessions: list }));
}

const familyName = (name: string) => name.replace(/,.*$/, "").trim().split(" ").pop() ?? name;

/** Every speaker and organiser once, in order of family name, with the talks and sessions they present. */
export function people(): Speaker[] {
  const byName = new Map<string, Speaker>();
  const add = (p: Person, href: string, title: string) => {
    const known = byName.get(p.name) ?? { ...p, entries: [] };
    if (!known.entries.some((e) => e.href === href)) known.entries.push({ href, title });
    byName.set(p.name, known);
  };
  for (const s of sessions) for (const p of s.people) add(p, `/session/${s.id}`, s.title);
  for (const t of talks) for (const p of t.authors) add(p, `/talk/${t.id}`, t.title);
  return [...byName.values()].sort(
    (a, b) => familyName(a.name).localeCompare(familyName(b.name)) || a.name.localeCompare(b.name),
  );
}

/** Sessions, talks and people whose words hold every word searched for. */
export function search(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { sessions: [], talks: [], people: [] };
  const holds = (...texts: (string | null)[]) => {
    const all = texts.join(" ").toLowerCase();
    return words.every((w) => all.includes(w));
  };
  return {
    sessions: sessions.filter((s) => holds(s.title, s.description, ...s.people.map((p) => p.name))),
    talks: talks.filter((t) => holds(t.title, t.abstract, ...t.authors.map((a) => a.name))),
    people: people().filter((p) => holds(p.name, p.affiliation)),
  };
}
