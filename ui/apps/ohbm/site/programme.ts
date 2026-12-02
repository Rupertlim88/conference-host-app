// One reader turns the sample programme into typed days, session types, sessions and talks.
import data from "./programme/programme.json" with { type: "json" };

export interface Conference {
  id: string;
  name: string;
  edition: string;
  venue: string;
  city: string;
  timeZone: string;
  /** The conference's offset from UTC on its days, such as "+02:00": every hour in the programme is local. */
  utcOffset: string;
  days: string[];
  source: string;
  /** False when the society no longer publishes who speaks in each session. */
  talkListsPublic: boolean;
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
  room: string;
}
export interface Talk {
  id: string;
  sessionId: string;
  title: string;
  authors: string[];
  start: string;
  abstract: string | null;
}
export interface TimeBlock {
  day: string;
  start: string;
  moment: Date;
  sessions: Session[];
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

/** Sessions and talks whose title, room, type or authors hold the words searched for. */
export function search(query: string): { sessions: Session[]; talks: Talk[] } {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { sessions: [], talks: [] };
  const holds = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  return {
    sessions: sessions.filter((s) => holds(`${s.title} ${s.type} ${s.room}`)),
    talks: talks.filter((t) => holds(`${t.title} ${t.authors.join(" ")}`)),
  };
}
