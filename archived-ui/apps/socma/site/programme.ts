// The programme is read once and handed out as typed tracks, sessions, talks and people.
import data from "./programme/programme.json" with { type: "json" };

export interface Author {
  name: string;
  affiliation?: string;
}

export interface Talk {
  id: string;
  sessionId: string;
  title: string;
  authors: Author[];
  start: string | null;
  abstract: string | null;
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
  description?: string | null;
  /** False where the society lists a session with no speakers or description, such as a meal or a board meeting. */
  detailsPublic?: false;
}

export interface Track {
  id: string;
  name: string;
  description?: string;
}

export interface Conference {
  id: string;
  name: string;
  edition: string;
  timeZone: string;
  days: string[];
  venue: string;
  city: string;
  source: string;
}

interface Programme {
  conference: Conference;
  tracks: Track[];
  sessions: Session[];
  talks: Talk[];
}

const programme = data as Programme;
const byStart = (a: Session, b: Session) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title);

export const conference = programme.conference;
export const tracks = programme.tracks;
export const sessions = [...programme.sessions].sort(byStart);
export const talks = programme.talks;

export const session = (id: string) => sessions.find((s) => s.id === id);
export const talk = (id: string) => talks.find((t) => t.id === id);
export const track = (id: string) => tracks.find((t) => t.id === id);
export const talksOf = (sessionId: string) => talks.filter((t) => t.sessionId === sessionId);
export const sessionsOf = (trackId: string) => sessions.filter((s) => s.trackIds.includes(trackId));
export const sessionsOn = (day: string) => sessions.filter((s) => s.day === day);

/** A day's sessions grouped by the time they share: one block per start and end. */
export function timeBlocks(day: string) {
  const blocks: { start: string; end: string; sessions: Session[] }[] = [];
  for (const s of sessionsOn(day)) {
    const block = blocks.find((b) => b.start === s.start && b.end === s.end);
    if (block) block.sessions.push(s);
    else blocks.push({ start: s.start, end: s.end, sessions: [s] });
  }
  return blocks;
}

/** Every speaker once, with their affiliation as published and their talks, by name. */
export function people() {
  const found = new Map<string, { name: string; affiliation: string; talks: Talk[] }>();
  for (const t of talks) {
    for (const a of t.authors) {
      const person = found.get(a.name) ?? { name: a.name, affiliation: a.affiliation ?? "", talks: [] };
      person.talks.push(t);
      found.set(a.name, person);
    }
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Sessions and talks holding every word of the query, in their title, description, abstract or speakers. */
export function search(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { sessions: [], talks: [] };
  const matches = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  return {
    sessions: sessions.filter((s) => matches(`${s.title} ${s.type} ${s.room} ${s.description ?? ""}`)),
    talks: talks.filter((t) => matches(`${t.title} ${t.abstract ?? ""} ${t.authors.map((a) => `${a.name} ${a.affiliation ?? ""}`).join(" ")}`)),
  };
}
