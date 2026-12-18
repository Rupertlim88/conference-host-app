import { describe, expect, test } from "vitest";

import {
  AskInputSchema,
  CalendarInputSchema,
  ChangeAnswerSchema,
  ConferenceInputSchema,
  PasteInputSchema,
  SessionCardSchema,
  SiteMatchSchema,
  TalkPageSchema,
} from "../src/index";

const match = {
  talk: "498390",
  number: "J9.4",
  title: "Smoke plumes from space",
  sessionId: "73193",
  date: "2027-01-13",
  start: "09:15",
  kind: "unexpected",
  score: 0.82,
  shared: ["intent"],
  why: "Both follow what a fire leaves behind.",
};
const card = {
  id: "73193",
  number: "J9",
  title: "Wildland Fire from Space I",
  kind: "Joint Session",
  format: "",
  date: "2027-01-13",
  start: "08:30",
  end: "10:00",
  room: "605",
  talks: 6,
  chair: "Alka Tiwari",
  coChairs: true,
  yours: false,
  matches: [match],
};
const frame = { yourTalk: { id: "1", number: "4.1", title: "Mine", sessionId: null }, held: 1, owner: false };

describe("the site's pages", () => {
  test("a page names its conference, session or talk by AMS's id, and a day by its date", () => {
    expect(ConferenceInputSchema.parse({ id: "1946", day: "2027-01-13" })).toEqual({ id: "1946", day: "2027-01-13" });
    expect(ConferenceInputSchema.parse({ id: "1946" })).toEqual({ id: "1946" });
    expect(ConferenceInputSchema.safeParse({ id: "../1946" }).success).toBe(false);
    expect(CalendarInputSchema.safeParse({ day: "13 January" }).success).toBe(false);
    expect(CalendarInputSchema.parse({})).toEqual({});
  });

  test("a match carries what it shares with your talk and why, in the API's words and within its limits", () => {
    expect(SiteMatchSchema.parse(match)).toEqual(match);
    expect(SiteMatchSchema.safeParse({ ...match, shared: [] }).success).toBe(false);
    expect(SiteMatchSchema.safeParse({ ...match, why: "x".repeat(801) }).success).toBe(false);
    expect(SiteMatchSchema.safeParse({ ...match, start: "9:15 AM" }).success).toBe(false);
  });

  test("a session card holds its time on the meeting's clock, its counts and its matches", () => {
    expect(SessionCardSchema.parse(card)).toEqual(card);
    expect(SessionCardSchema.safeParse({ ...card, talks: -1 }).success).toBe(false);
  });

  test("a talk's page holds its abstract and, when it matches yours, the match", () => {
    const page = {
      frame,
      talk: {
        id: "498390",
        number: "J9.4",
        title: "Smoke plumes from space",
        kind: "oral",
        date: "2027-01-13",
        start: "09:15",
        end: "09:30",
        room: "605",
        building: "Colorado Convention Center",
        abstract: "We follow smoke.",
        authorLine: "A. Person, Somewhere",
        affiliations: [],
        yours: false,
        session: { id: "73193", number: "J9", title: "Wildland Fire from Space I", kind: "Joint Session" },
        conference: { id: "1946", title: "Fire" },
      },
      match,
    };
    expect(TalkPageSchema.parse(page)).toEqual(page);
    expect(TalkPageSchema.parse({ ...page, match: null }).match).toBeNull();
  });
});

describe("changing the matches", () => {
  test("a paste is text of at most four million characters, and may name the talk it is for", () => {
    expect(PasteInputSchema.parse({ text: "{}", yourTalk: "498388" })).toEqual({ text: "{}", yourTalk: "498388" });
    expect(PasteInputSchema.safeParse({ text: "" }).success).toBe(false);
    expect(PasteInputSchema.safeParse({ text: "x".repeat(4_000_001) }).success).toBe(false);
    expect(AskInputSchema.safeParse({ talk: "498388" }).success).toBe(true);
    expect(AskInputSchema.safeParse({}).success).toBe(false);
  });

  test("the answer says what was saved, or why nothing was", () => {
    const state = {
      owner: true,
      apiSet: false,
      saved: {
        yourTalk: "498388",
        title: "Hail",
        source: "paste",
        savedAt: "2026-12-18T02:00:00.000Z",
        answers: 1,
        matches: 3,
        held: 2,
        talksFor: [{ id: "498388", title: "Hail" }],
      },
    };
    expect(ChangeAnswerSchema.parse({ outcome: "saved", state })).toEqual({ outcome: "saved", state });
    expect(ChangeAnswerSchema.parse({ outcome: "refused", reason: "The paste is empty." }).outcome).toBe("refused");
    for (const outcome of ["judging", "unavailable", "not-set"]) expect(ChangeAnswerSchema.safeParse({ outcome }).success).toBe(true);
    expect(ChangeAnswerSchema.safeParse({ outcome: "saved" }).success).toBe(false);
  });
});
