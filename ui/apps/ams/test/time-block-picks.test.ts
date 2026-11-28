import type { AroundMatch, AroundPool } from "@repo/host-contracts";
import { describe, expect, test } from "vitest";

import { slotPicks } from "@/improvements/time-block-picks/time-block-picks";

import { sessionSummary, talkSummary } from "./fixtures";

// Monday 11 and Tuesday 12 January 2027, in UTC; the meeting's clock is seven hours behind.
const at = (day: number, time: string) => `2027-01-${day}T${time}:00.000Z`;
const A = sessionSummary({ id: "A", startsAt: at(12, "15:30"), endsAt: at(12, "17:00") });
const B = sessionSummary({ id: "B", startsAt: at(12, "15:30"), endsAt: at(12, "17:00") });
const C = sessionSummary({ id: "C", startsAt: at(11, "21:00"), endsAt: at(11, "22:30") });
const sessions = [A, B, C];

const match = (talkId: string, sessionId: string | null, over: Partial<AroundMatch> = {}): AroundMatch => ({
  talk: talkSummary({ id: talkId, sessionId, startsAt: at(12, "15:45") }),
  kind: "core",
  score: 0.5,
  reason: `Why ${talkId} matches`,
  tracks: [],
  ...over,
});
const pool = (id: string, ...matches: AroundMatch[]): AroundPool => ({ id, matches });
const ids = (pools: AroundPool[]) => slotPicks(pools, sessions).map((slot) => [slot.startsAt, slot.picks.map((p) => p.session.id)]);

describe("slotPicks", () => {
  test("each time slot the backend has a pool for, earliest first, recommends the sessions of its talks in the API's order", () => {
    expect(ids([pool(at(12, "15:30"), match("b1", "B"), match("a1", "A")), pool(at(11, "21:00"), match("c1", "C"))])).toEqual([
      [at(11, "21:00"), ["C"]],
      [at(12, "15:30"), ["B", "A"]],
    ]);
  });

  test("the slot's sessions are those that start at the pool's instant, however its time is written", () => {
    expect(ids([pool("2027-01-12T15:30:00Z", match("a1", "A"))])).toEqual([["2027-01-12T15:30:00Z", ["A"]]]);
  });

  test("a talk whose session starts at another time, is not known, or is in no session is left out, and a slot left empty goes", () => {
    expect(ids([pool(at(12, "15:30"), match("c1", "C"), match("x1", "77102"), match("x2", null))])).toEqual([]);
  });

  test("a recommendation carries its match's kind and reason, and when its related talk starts", () => {
    const listed = match("b1", "B", { kind: "unexpected", talk: talkSummary({ id: "b1", sessionId: "B", startsAt: at(12, "15:35") }) });
    const [slot] = slotPicks([pool(at(12, "15:30"), listed)], sessions);
    expect(slot!.picks).toEqual([{ session: B, kind: "unexpected", reason: "Why b1 matches", talkAt: at(12, "15:35") }]);
  });
});
