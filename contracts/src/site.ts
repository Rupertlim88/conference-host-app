// The site's pages and its matches have fixed forms.
import { ConnectionSchema, MatchKindSchema } from "@repo/contracts/public";
import { z } from "zod";

import { Id } from "./programme";

/** A date on the meeting's clock, such as 2027-01-13. */
export const MeetingDateSchema = z.iso.date();
/** A time on the meeting's clock, to the minute, such as 09:15. */
export const ClockTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

const ConferenceRefSchema = z.strictObject({ id: Id, title: z.string() });
const count = z.int().min(0);

/** A talk that matches yours: where and when it is, its kind and score, what it shares with your talk, and why the two
 *  meet, in the conference API's words and within its limits for them. */
export const SiteMatchSchema = z.strictObject({
  talk: Id,
  number: z.string(),
  title: z.string(),
  sessionId: Id.nullable(),
  date: MeetingDateSchema.nullable(),
  start: ClockTimeSchema.nullable(),
  kind: MatchKindSchema,
  score: ConnectionSchema.shape.score,
  shared: ConnectionSchema.shape.shared,
  why: ConnectionSchema.shape.descriptions.def.items[0],
});
export type SiteMatch = z.infer<typeof SiteMatchSchema>;

/** The talk the matches are for. */
export const YourTalkSchema = z.strictObject({ id: Id, number: z.string(), title: z.string(), sessionId: Id.nullable() });
export type YourTalk = z.infer<typeof YourTalkSchema>;

/** What every page knows of the matches: your talk, how many of its matches the programme holds, and whether the
 *  person may change them. */
export const SiteFrameSchema = z.strictObject({ yourTalk: YourTalkSchema.nullable(), held: count, owner: z.boolean() });
export type SiteFrame = z.infer<typeof SiteFrameSchema>;

/** A session as a card shows it: its time, place, how many talks it holds, its first chair, and its matched talks. */
export const SessionCardSchema = z.strictObject({
  id: Id,
  number: z.string(),
  title: z.string(),
  kind: z.string(),
  format: z.string(),
  date: MeetingDateSchema.nullable(),
  start: ClockTimeSchema.nullable(),
  end: ClockTimeSchema.nullable(),
  room: z.string(),
  talks: count,
  chair: z.string(),
  coChairs: z.boolean(),
  yours: z.boolean(),
  matches: z.array(SiteMatchSchema),
});
export type SessionCard = z.infer<typeof SessionCardSchema>;

/** Sessions of the same start and end; a block with no start holds the sessions with no set time. */
export const TimeBlockSchema = z.strictObject({
  start: ClockTimeSchema.nullable(),
  end: ClockTimeSchema.nullable(),
  sessions: z.array(SessionCardSchema),
});
export type TimeBlock = z.infer<typeof TimeBlockSchema>;

/** A day to choose, and how many of its talks match yours. */
export const SiteDaySchema = z.strictObject({ date: MeetingDateSchema, matchedTalks: count });
export type SiteDay = z.infer<typeof SiteDaySchema>;

export const ConferenceInputSchema = z.strictObject({ id: Id, day: MeetingDateSchema.optional() });
export type ConferenceInput = z.infer<typeof ConferenceInputSchema>;
export const CalendarInputSchema = z.strictObject({ day: MeetingDateSchema.optional() });
export type CalendarInput = z.infer<typeof CalendarInputSchema>;

/** Page 1: the conferences and symposia, each with its days, sessions and the sessions holding a match. */
export const ConferencesPageSchema = z.strictObject({
  frame: SiteFrameSchema,
  conferences: z.array(
    z.strictObject({
      id: Id,
      title: z.string(),
      firstDay: MeetingDateSchema.nullable(),
      lastDay: MeetingDateSchema.nullable(),
      sessions: count,
      yours: z.boolean(),
      matchedTalks: count,
      matchedSessions: z.array(SessionCardSchema),
    }),
  ),
});
export type ConferencesPage = z.infer<typeof ConferencesPageSchema>;

/** Page 2: one conference's sessions on one of its days. */
export const ConferencePageSchema = z.strictObject({
  frame: SiteFrameSchema,
  conference: z.strictObject({
    id: Id,
    title: z.string(),
    firstDay: MeetingDateSchema.nullable(),
    lastDay: MeetingDateSchema.nullable(),
    matchedTalks: count,
    firstMatch: SiteMatchSchema.nullable(),
  }),
  days: z.array(SiteDaySchema),
  day: MeetingDateSchema.nullable(),
  blocks: z.array(TimeBlockSchema),
});
export type ConferencePage = z.infer<typeof ConferencePageSchema>;

/** A talk as its session's page lists it. */
export const SessionTalkSchema = z.strictObject({
  id: Id,
  number: z.string(),
  title: z.string(),
  kind: z.string(),
  start: ClockTimeSchema.nullable(),
  end: ClockTimeSchema.nullable(),
  presenter: z.string(),
  yours: z.boolean(),
  match: SiteMatchSchema.nullable(),
});
export type SessionTalk = z.infer<typeof SessionTalkSchema>;

/** Page 3: one session, with its place, chairs, conferences and talks. */
export const SessionPageSchema = z.strictObject({
  frame: SiteFrameSchema,
  session: SessionCardSchema.extend({ building: z.string(), chairs: z.string(), conferences: z.array(ConferenceRefSchema) }),
  talks: z.array(SessionTalkSchema),
});
export type SessionPage = z.infer<typeof SessionPageSchema>;

/** Page 4: one talk, with its abstract, and its match when it matches yours. */
export const TalkPageSchema = z.strictObject({
  frame: SiteFrameSchema,
  talk: z.strictObject({
    id: Id,
    number: z.string(),
    title: z.string(),
    kind: z.string(),
    date: MeetingDateSchema.nullable(),
    start: ClockTimeSchema.nullable(),
    end: ClockTimeSchema.nullable(),
    room: z.string(),
    building: z.string(),
    abstract: z.string(),
    authorLine: z.string(),
    affiliations: z.array(z.string()),
    yours: z.boolean(),
    session: z.strictObject({ id: Id, number: z.string(), title: z.string(), kind: z.string() }).nullable(),
    conference: ConferenceRefSchema.nullable(),
  }),
  match: SiteMatchSchema.nullable(),
});
export type TalkPage = z.infer<typeof TalkPageSchema>;

/** A session the calendar puts first in its block, and the other sessions in the block that also match, with whether
 *  their matched talks start at least 15 minutes apart. */
export const CalendarTopSchema = z.strictObject({
  card: SessionCardSchema,
  sameTime: z
    .strictObject({
      sessions: z.array(z.strictObject({ id: Id, number: z.string(), kind: z.string() })).min(1),
      apart: z.boolean(),
    })
    .nullable(),
});
export type CalendarTop = z.infer<typeof CalendarTopSchema>;

/** Page 5: every session of one day, the all-day ones apart and the rest in time blocks, those holding a match first. */
export const CalendarPageSchema = z.strictObject({
  frame: SiteFrameSchema,
  meeting: z.strictObject({ name: z.string(), firstDay: MeetingDateSchema, lastDay: MeetingDateSchema, city: z.string() }),
  matchedTalks: count,
  matchedSessions: count,
  days: z.array(SiteDaySchema),
  day: MeetingDateSchema.nullable(),
  allDay: z.array(SessionCardSchema),
  blocks: z.array(
    z.strictObject({
      start: ClockTimeSchema,
      end: ClockTimeSchema.nullable(),
      top: z.array(CalendarTopSchema),
      others: z.array(SessionCardSchema),
    }),
  ),
});
export type CalendarPage = z.infer<typeof CalendarPageSchema>;

/** A paste: the match JSON the conference API printed, and the talk it is for, when named. */
export const PasteInputSchema = z.strictObject({ text: z.string().min(1).max(4_000_000), yourTalk: Id.optional() });
export type PasteInput = z.infer<typeof PasteInputSchema>;
/** Asking the API for a talk's matches. */
export const AskInputSchema = z.strictObject({ talk: Id });
export type AskInput = z.infer<typeof AskInputSchema>;

/** What the matches are: the talk they are for, how and when they came, how many answers and matches they hold and
 *  how many of those the programme holds, and the talks the answers are for; with whether the person may change them
 *  and whether the matching API is set. */
export const MatchesStateSchema = z.strictObject({
  owner: z.boolean(),
  apiSet: z.boolean(),
  saved: z
    .strictObject({
      yourTalk: Id,
      title: z.string().nullable(),
      source: z.enum(["paste", "api"]),
      savedAt: z.iso.datetime(),
      answers: count,
      matches: count,
      held: count,
      // The API's own ids for the talks it answered about, which may be any partner's ids.
      talksFor: z.array(z.strictObject({ id: z.string(), title: z.string() })),
    })
    .nullable(),
});
export type MatchesState = z.infer<typeof MatchesStateSchema>;

/** What pasting or asking answered: saved, refused with the reason, or nothing saved because the API is still
 *  judging, cannot answer, or is not set. */
export const ChangeAnswerSchema = z.discriminatedUnion("outcome", [
  z.strictObject({ outcome: z.literal("saved"), state: MatchesStateSchema }),
  z.strictObject({ outcome: z.literal("refused"), reason: z.string() }),
  z.strictObject({ outcome: z.literal("judging") }),
  z.strictObject({ outcome: z.literal("unavailable") }),
  z.strictObject({ outcome: z.literal("not-set") }),
]);
export type ChangeAnswer = z.infer<typeof ChangeAnswerSchema>;
