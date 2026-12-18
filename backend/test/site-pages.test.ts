import { describe, expect, test } from "vitest";

import { calendarPage, conferencePage, conferencesPage, sessionPage, talkPage, type SiteData } from "../src/site-pages";
import type { YourMatch } from "../src/site-matches";
import { at, MON, published, THU } from "./site-programme";

const why = (talk: string) => `Why ${talk} meets yours.`;
const matches: YourMatch[] = ["K3", "K4", "X", "K1"].map((talk) => ({ talk, kind: "core", score: 0.8, shared: ["intent"], why: why(talk) }));
const data: SiteData = { published, matches, yourTalk: "K6", owner: false };
const none: SiteData = { published, matches: [], yourTalk: null, owner: false };

describe("what every page knows of the matches", () => {
  test("your talk, and how many of its matches the programme holds", () => {
    expect(conferencesPage(data).frame).toEqual({ yourTalk: { id: "K6", number: "1.3", title: "Talk K6", sessionId: "S1" }, held: 3, owner: false });
    expect(conferencesPage({ ...none, owner: true }).frame).toEqual({ yourTalk: null, held: 0, owner: true });
  });
});

describe("the conferences and symposia", () => {
  test("the listed conferences in AMS's order, each with its days, sessions and matched talks", () => {
    const page = conferencesPage(data);
    expect(page.conferences.map((c) => [c.id, c.firstDay, c.lastDay, c.sessions, c.yours, c.matchedTalks])).toEqual([
      ["T1", MON, THU, 3, true, 3],
      ["T2", MON, MON, 3, false, 1],
    ]);
    expect(page.conferences[0]!.matchedSessions.map((s) => s.id)).toEqual(["S1", "S3", "S2"]);
  });

  test("a session card holds its time, room, talks counted without breaks, its first chair and its matches", () => {
    const card = conferencesPage(data).conferences[0]!.matchedSessions[0]!;
    expect(card).toMatchObject({ id: "S1", date: MON, start: "08:30", end: "09:45", room: "304", talks: 3, chair: "Alka Tiwari", coChairs: true, yours: true });
    expect(card.matches).toEqual([
      { talk: "K1", number: "1.1", title: "Talk K1", sessionId: "S1", date: MON, start: "08:30", kind: "core", score: 0.8, shared: ["intent"], why: why("K1") },
    ]);
    const solo = conferencesPage(data).conferences[0]!.matchedSessions[1]!;
    expect([solo.chair, solo.coChairs]).toEqual(["Dee Solo", false]);
  });

  test("with no matches saved, nothing is marked", () => {
    expect(conferencesPage(none).conferences.every((c) => c.matchedTalks === 0 && !c.yours && c.matchedSessions.length === 0)).toBe(true);
  });
});

describe("a conference", () => {
  test("opens on the first day holding a match, its sessions in time blocks", () => {
    const page = conferencePage(data, "T1")!;
    expect(page.conference).toMatchObject({ id: "T1", firstDay: MON, lastDay: THU, matchedTalks: 3 });
    expect(page.conference.firstMatch?.talk).toBe("K1");
    expect(page.days).toEqual([
      { date: MON, matchedTalks: 2 },
      { date: THU, matchedTalks: 1 },
    ]);
    expect(page.day).toBe(MON);
    expect(page.blocks.map((b) => [b.start, b.end, b.sessions.map((s) => s.id)])).toEqual([["08:30", "09:45", ["S1", "S3"]]]);
  });

  test("another of its days can be chosen; a day it does not have, or an unknown conference, is not found", () => {
    expect(conferencePage(data, "T1", THU)!.blocks.map((b) => b.sessions.map((s) => s.id))).toEqual([["S2"]]);
    expect(conferencePage(data, "T1", "2027-01-12")).toBeNull();
    expect(conferencePage(data, "nope")).toBeNull();
  });

  test("with no matches, it opens on its first day; sessions with no set time sit in a block of their own", () => {
    expect(conferencePage(none, "T1")!.day).toBe(MON);
    const exhibit = conferencePage(none, "T3")!;
    expect([exhibit.days, exhibit.day, exhibit.blocks.map((b) => [b.start, b.sessions.map((s) => s.id)])]).toEqual([[], null, [[null, ["S6"]]]]);
  });
});

describe("a session", () => {
  test("shows its place, chairs, conferences and talks in AMS's order, with your talk and its matches marked", () => {
    const page = sessionPage(data, "S1")!;
    expect(page.session).toMatchObject({ id: "S1", building: "Colorado Convention Center", conferences: [{ id: "T1", title: "41st Conference on Hydrology" }] });
    expect(page.session.chairs).toMatch(/^Chair: Alka Tiwari/);
    expect(page.talks.map((t) => [t.id, t.start, t.presenter, t.yours, t.match?.why ?? null])).toEqual([
      ["K1", "08:30", "Presenter K1", false, why("K1")],
      ["K2", "08:45", "Presenter K2", false, null],
      ["K6", "09:00", "Presenter K6", true, null],
      ["K5", null, "Presenter K5", false, null],
    ]);
    expect(sessionPage(data, "nope")).toBeNull();
  });
});

describe("a talk", () => {
  test("shows its time, place, session and conference, and its match", () => {
    const detail = { ...published.talks.find((t) => t.id === "K3")!, abstract: "Burn scars.", authorLine: "A. Meyer, CSU", affiliations: ["CSU"] };
    const page = talkPage(data, detail);
    expect(page.talk).toMatchObject({
      id: "K3",
      date: THU,
      start: "15:00",
      end: "16:30",
      abstract: "Burn scars.",
      yours: false,
      session: { id: "S2", number: "2", title: "Session S2", kind: "Poster Session" },
      conference: { id: "T1", title: "41st Conference on Hydrology" },
    });
    expect(page.match?.why).toBe(why("K3"));
    const mine = talkPage(data, { ...published.talks.find((t) => t.id === "K6")!, abstract: "", authorLine: "", affiliations: [] });
    expect([mine.talk.yours, mine.match]).toEqual([true, null]);
  });
});

describe("the Meeting Calendar", () => {
  test("opens on the first day holding a match, with its all-day sessions apart and matched sessions first in their block", () => {
    const page = calendarPage(data)!;
    expect([page.matchedTalks, page.matchedSessions, page.day]).toEqual([3, 3, MON]);
    expect(page.meeting).toEqual({ name: "107th AMS Annual Meeting", firstDay: "2027-01-10", lastDay: THU, city: "Denver, CO" });
    expect(page.days).toEqual([
      { date: MON, matchedTalks: 2 },
      { date: THU, matchedTalks: 1 },
    ]);
    expect(page.allDay.map((s) => s.id)).toEqual(["S5"]);
    expect(page.blocks.map((b) => [b.start, b.end, b.top.map((t) => t.card.id), b.others.map((s) => s.id)])).toEqual([
      ["08:30", "09:45", ["S1", "S3"], []],
      ["10:00", "10:45", [], ["S4"]],
    ]);
  });

  test("a matched session says which other sessions in its block match too, and whether their talks are 15 minutes apart", () => {
    const [s1, s3] = calendarPage(data)!.blocks[0]!.top;
    expect(s1!.sameTime).toEqual({ sessions: [{ id: "S3", number: "J1", kind: "Joint Session" }], apart: false });
    expect(s3!.sameTime).toEqual({ sessions: [{ id: "S1", number: "1", kind: "Session" }], apart: false });
    const later = { ...published, talks: published.talks.map((t) => (t.id === "K4" ? { ...t, start: at(MON, "09:15") } : t)) };
    expect(calendarPage({ ...data, published: later })!.blocks[0]!.top[0]!.sameTime?.apart).toBe(true);
  });

  test("another day can be chosen, and a day with no sessions is not found", () => {
    expect(calendarPage(data, THU)!.blocks.map((b) => b.top.map((t) => t.card.id))).toEqual([["S2"]]);
    expect(calendarPage(data, "2027-01-12")).toBeNull();
    expect(calendarPage(none)!.day).toBe(MON);
  });
});
