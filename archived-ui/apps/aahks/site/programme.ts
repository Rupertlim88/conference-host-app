// The programme module reads the sample programme and gives typed days, topics, sessions, talks and other events.
import data from "./programme/programme.json" with { type: "json" };

export interface Conference {
  id: string;
  name: string;
  edition: string;
  dates: string;
  venue: string;
  timeZone: string;
  days: string[];
  source: string;
}
export interface Track {
  id: string;
  name: string;
}
export interface Session {
  id: string;
  code: string;
  title: string;
  type: string;
  trackIds: string[];
  day: string;
  start: string;
  end: string;
  room: string;
  chairs: string | null;
  description: string | null;
}
export interface Talk {
  id: string;
  sessionId: string;
  number: string | null;
  title: string;
  presenter: string | null;
  place: string | null;
  authors: string[];
  start: string;
  end: string;
  abstract: string | null;
}
/** Anything else on the daily schedule: registration, meals, courses, receptions, industry symposia. */
export interface Event {
  day: string;
  start: string;
  end: string;
  title: string;
  room: string;
  note: string | null;
  industry: boolean;
}
/** One row of a day's agenda: a session with talks, or another event. */
export interface AgendaItem {
  start: string;
  end: string;
  title: string;
  room: string;
  note: string | null;
  session: Session | null;
  industry: boolean;
}
export interface TimeBlock {
  day: string;
  start: string;
  sessions: Session[];
}

const programme = data as { conference: Conference; tracks: Track[]; sessions: Session[]; talks: Talk[]; events: Event[] };
const byTime = (a: Session, b: Session) => (a.day + a.start + a.title).localeCompare(b.day + b.start + b.title);

export const conference = programme.conference;
export const tracks = programme.tracks;
export const sessions = [...programme.sessions].sort(byTime);
export const talks = programme.talks;
export const events = programme.events;

export const session = (id: string) => sessions.find((s) => s.id === id);
export const talk = (id: string) => talks.find((t) => t.id === id);
export const track = (id: string) => tracks.find((t) => t.id === id);
export const sessionsOn = (day: string) => sessions.filter((s) => s.day === day);
export const sessionsIn = (trackId: string) => sessions.filter((s) => s.trackIds.includes(trackId));
export const talksOf = (sessionId: string) => talks.filter((t) => t.sessionId === sessionId).sort((a, b) => a.start.localeCompare(b.start));

/** A day's whole agenda, as the daily schedule lists it: sessions and other events, in time order. */
export function agendaOn(day: string): AgendaItem[] {
  const items: AgendaItem[] = [
    ...sessionsOn(day).map((s) => ({ start: s.start, end: s.end, title: `${s.code}: ${s.title}`, room: s.room, note: s.chairs, session: s, industry: false })),
    ...events.filter((e) => e.day === day).map((e) => ({ ...e, session: null })),
  ];
  return items.sort((a, b) => a.start.localeCompare(b.start));
}

/** The meeting's time blocks: the sessions that start in the same hour of each day, in time order. */
export function timeBlocks(): TimeBlock[] {
  const blocks = new Map<string, TimeBlock>();
  for (const s of sessions) {
    const start = `${s.start.slice(0, 2)}:00`;
    const key = s.day + start;
    if (!blocks.has(key)) blocks.set(key, { day: s.day, start, sessions: [] });
    blocks.get(key)!.sessions.push(s);
  }
  return [...blocks.values()];
}

/** Sessions and talks whose title, people or room hold every word of the query; nothing for an empty query. */
export function search(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.length > 0 && words.every((w) => text.toLowerCase().includes(w));
  return {
    sessions: sessions.filter((s) => matches(`${s.code} ${s.title} ${s.room} ${s.type} ${s.chairs ?? ""}`)),
    talks: talks.filter((t) => matches(`${t.number ?? ""} ${t.title} ${t.presenter ?? ""} ${t.authors.join(" ")}`)),
  };
}

/** Every presenter once, by name, with their city and talks. */
export function people() {
  const byName = new Map<string, { name: string; affiliation: string; talks: Talk[] }>();
  for (const t of talks) {
    if (!t.presenter) continue;
    const name = t.presenter;
    if (!byName.has(name)) byName.set(name, { name, affiliation: t.place ?? "", talks: [] });
    byName.get(name)!.talks.push(t);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}
