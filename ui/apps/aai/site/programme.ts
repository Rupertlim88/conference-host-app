// One reader turns the sample programme into typed days, session types, sessions, talks and speakers.
import data from "./programme/programme.json" with { type: "json" };

export interface Conference {
  id: string;
  name: string;
  edition: string;
  venue: string;
  city: string;
  timeZone: string;
  /** The conference's offset from UTC on its days, such as "-04:00": every hour in the programme is local. */
  utcOffset: string;
  days: string[];
  source: string;
  /** False when the society does not publish every session's talks on pages the demo can read. */
  talkListsPublic: boolean;
  dayThemes: Record<string, string>;
}
export interface Track {
  id: string;
  name: string;
}
export interface Session {
  id: string;
  code: string | null;
  title: string;
  type: string;
  trackIds: string[];
  day: string;
  start: string;
  end: string;
  room: string;
  /** Who sponsors or chairs the session, as the programme guide prints it. */
  notes: string | null;
}
export interface Talk {
  id: string;
  sessionId: string;
  title: string;
  authors: string[];
  affiliations?: string[];
  start: string;
  abstract: string | null;
}
export interface TimeBlock {
  day: string;
  start: string;
  moment: Date;
  sessions: Session[];
}
export interface Person {
  name: string;
  affiliation: string;
  sortKey: string;
  talks: Talk[];
}

export const conference: Conference = data.conference;
export const tracks: Track[] = data.tracks;
export const sessions: Session[] = [...data.sessions].sort((a, b) => (a.day + a.start).localeCompare(b.day + b.start));
export const talks: Talk[] = data.talks;

/** The moment an hour of a conference day stands for, read in the conference's own time zone. */
export const at = (day: string, hour: string) => new Date(`${day}T${hour}:00${conference.utcOffset}`);

export const sessionById = (id: string) => sessions.find((s) => s.id === id);
export const talkById = (id: string) => talks.find((t) => t.id === id);
export const trackById = (id: string) => tracks.find((t) => t.id === id);
export const sessionsOn = (day: string) => sessions.filter((s) => s.day === day);
export const sessionsInTrack = (trackId: string) => sessions.filter((s) => s.trackIds.includes(trackId));
export const talksIn = (sessionId: string) => talks.filter((t) => t.sessionId === sessionId).sort((a, b) => a.start.localeCompare(b.start));

/** Sessions grouped by the day and hour they start, in programme order. */
export function timeBlocks(): TimeBlock[] {
  const blocks: TimeBlock[] = [];
  for (const session of sessions) {
    const last = blocks[blocks.length - 1];
    if (last && last.day === session.day && last.start === session.start) last.sessions.push(session);
    else blocks.push({ day: session.day, start: session.start, moment: at(session.day, session.start), sessions: [session] });
  }
  return blocks;
}

/** Every speaker once, sorted by surname, with the talks they give. */
export function people(): Person[] {
  const byName = new Map<string, Person>();
  for (const talk of talks) {
    talk.authors.forEach((name, i) => {
      const person = byName.get(name) ?? { name, affiliation: talk.affiliations?.[i] ?? "", sortKey: `${name.split(" ").pop()} ${name}`, talks: [] };
      person.talks.push(talk);
      byName.set(name, person);
    });
  }
  return [...byName.values()].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
}

/** Sessions and talks whose code, title, room, type, speakers or affiliations hold the words searched for. */
export function search(query: string): { sessions: Session[]; talks: Talk[] } {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { sessions: [], talks: [] };
  const holds = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  return {
    sessions: sessions.filter((s) => holds(`${s.code ?? ""} ${s.title} ${s.type} ${s.room}`)),
    talks: talks.filter((t) => holds(`${t.title} ${t.authors.join(" ")} ${(t.affiliations ?? []).join(" ")}`)),
  };
}
