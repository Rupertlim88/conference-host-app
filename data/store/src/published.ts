// The site reads AMS's whole published programme as AMS published it.
import { asc, eq } from "drizzle-orm";

import type { Db } from "./connect";
import { SOCIETY_TABLES, type Society } from "./tables";
import { zonedDateTime } from "./time";

export interface PublishedMeeting {
  name: string;
  startsOn: string;
  endsOn: string;
  timeZone: string;
  venue: string;
  city: string;
}

/** A conference, and whether the conferences list shows it. */
export interface PublishedTrack {
  id: string;
  code: string;
  title: string;
  listed: boolean;
}

/** A session at its published time and place. Times are the meeting's clock, with their offset
 *  (2027-01-11T08:30:00-07:00). */
export interface PublishedSession {
  id: string;
  number: string;
  title: string;
  kind: string;
  format: string;
  chairs: string;
  start: string | null;
  end: string | null;
  room: string;
  building: string;
  trackIds: string[];
}

/** A talk as AMS publishes it, without the text only its own page shows. */
export interface PublishedTalk {
  id: string;
  sessionId: string | null;
  number: string;
  title: string;
  kind: string;
  start: string | null;
  end: string | null;
  room: string;
  building: string;
  presentingAuthor: string;
  trackIds: string[];
  sort: number;
}

/** A talk with the text its own page shows. */
export interface PublishedTalkDetail extends PublishedTalk {
  abstract: string;
  authorLine: string;
  affiliations: string[];
}

export interface Published {
  meeting: PublishedMeeting | null;
  /** Every conference, in AMS's order. */
  tracks: PublishedTrack[];
  sessions: PublishedSession[];
  talks: PublishedTalk[];
}

export function createPublished(db: Db, society: Society) {
  const t = SOCIETY_TABLES[society];
  const talkColumns = {
    id: t.wholeTalks.id,
    sessionId: t.wholeTalks.sessionId,
    number: t.wholeTalks.number,
    title: t.wholeTalks.title,
    kind: t.wholeTalks.kind,
    startsAt: t.wholeTalks.startsAt,
    endsAt: t.wholeTalks.endsAt,
    room: t.wholeTalks.room,
    building: t.wholeTalks.building,
    presentingAuthor: t.wholeTalks.presentingAuthor,
    trackIds: t.wholeTalks.trackIds,
    sort: t.wholeTalks.sort,
  };

  async function zone(): Promise<string> {
    const [meeting] = await db.select({ timeZone: t.meeting.timeZone }).from(t.meeting).limit(1);
    return meeting?.timeZone ?? "UTC";
  }

  const clock = (instant: Date | null, timeZone: string) => (instant ? zonedDateTime(instant, timeZone) : null);

  type TalkRow = Omit<PublishedTalk, "start" | "end"> & { startsAt: Date | null; endsAt: Date | null };
  const toTalk = ({ startsAt, endsAt, ...talk }: TalkRow, timeZone: string): PublishedTalk => ({
    ...talk,
    start: clock(startsAt, timeZone),
    end: clock(endsAt, timeZone),
  });

  return {
    /** The meeting, every conference, every session at its published time and place, and every talk AMS publishes. */
    async contents(): Promise<Published> {
      const [[meeting], tracks, sessions, talks] = await Promise.all([
        db
          .select({
            name: t.meeting.name,
            startsOn: t.meeting.startsOn,
            endsOn: t.meeting.endsOn,
            timeZone: t.meeting.timeZone,
            venue: t.meeting.venue,
            city: t.meeting.city,
          })
          .from(t.meeting)
          .limit(1),
        db
          .select({ id: t.tracks.id, code: t.tracks.code, title: t.tracks.title, listed: t.tracks.listed })
          .from(t.tracks)
          .orderBy(asc(t.tracks.sort), asc(t.tracks.id)),
        db
          .select({
            id: t.sessions.id,
            number: t.sessions.number,
            title: t.sessions.title,
            kind: t.sessions.kind,
            format: t.sessions.format,
            chairs: t.sessions.chairs,
            startsAt: t.sessions.pubStartsAt,
            endsAt: t.sessions.pubEndsAt,
            room: t.sessions.pubRoom,
            building: t.sessions.pubBuilding,
            trackIds: t.sessions.trackIds,
          })
          .from(t.sessions)
          .orderBy(asc(t.sessions.pubStartsAt), asc(t.sessions.id)),
        db
          .select(talkColumns)
          .from(t.wholeTalks)
          .orderBy(asc(t.wholeTalks.sessionId), asc(t.wholeTalks.sort), asc(t.wholeTalks.id)),
      ]);
      const timeZone = meeting?.timeZone ?? "UTC";
      return {
        meeting: meeting ?? null,
        tracks,
        sessions: sessions.map(({ startsAt, endsAt, ...s }) => ({ ...s, start: clock(startsAt, timeZone), end: clock(endsAt, timeZone) })),
        talks: talks.map((talk) => toTalk(talk, timeZone)),
      };
    },

    /** One talk with its abstract, authors and affiliations, or null when AMS publishes no such talk. */
    async talk(id: string): Promise<PublishedTalkDetail | null> {
      const [row] = await db
        .select({ ...talkColumns, abstract: t.wholeTalks.abstract, authorLine: t.wholeTalks.authorLine, affiliations: t.wholeTalks.affiliations })
        .from(t.wholeTalks)
        .where(eq(t.wholeTalks.id, id));
      if (!row) return null;
      const { abstract, authorLine, affiliations, ...talk } = row;
      return { ...toTalk(talk, await zone()), abstract, authorLine, affiliations };
    },
  };
}

export type PublishedStore = ReturnType<typeof createPublished>;
