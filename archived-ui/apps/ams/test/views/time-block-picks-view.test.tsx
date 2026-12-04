// @vitest-environment jsdom
import type { AroundAbstract, AroundMatch } from "@repo/host-contracts";
import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";

import { SchedulePicksView } from "@/improvements/time-block-picks/time-block-picks";

import { aroundPools, sessionSummary, talkSummary } from "../fixtures";
import { renderApp } from "../render";

// Real sessions: two on Tuesday, January 12, 2027, at 8:30 AM in Denver, and one on Monday at 2:00 PM.
const weather = sessionSummary({ id: "77136", number: "5", kind: "Session", title: "Major Weather Impacts I", startsAt: "2027-01-12T15:30:00.000Z", endsAt: "2027-01-12T16:45:00.000Z" });
const lightning = sessionSummary({ id: "76096", number: "5", kind: "Session", title: "Global Lightning Observations and Climatology", startsAt: "2027-01-12T15:30:00.000Z", endsAt: "2027-01-12T17:00:00.000Z" });
const fire = sessionSummary({ id: "75647", number: "J1B", kind: "Joint Session", title: "Impacts of Wildfires on Atmospheric Chemistry", startsAt: "2027-01-11T21:00:00.000Z", endsAt: "2027-01-11T22:30:00.000Z" });
const sessions = [weather, lightning, fire];

const match = (id: string, sessionId: string, startsAt: string, kind: AroundMatch["kind"], reason: string): AroundMatch => ({
  talk: talkSummary({ id, sessionId, startsAt }),
  kind,
  score: 0.8,
  reason,
  tracks: [],
});
// The matching API's pools for two time slots, each in its order.
const pools = aroundPools({
  timeBlock: [
    {
      id: "2027-01-12T15:30:00.000Z",
      matches: [
        match("490001", "76096", "2027-01-12T15:30:00.000Z", "unexpected", "Lightning climatology uses the same records."),
        match("489233", "77136", "2027-01-12T16:00:00.000Z", "core", "Both count a record year of severe weather."),
      ],
    },
    { id: "2027-01-11T21:00:00.000Z", matches: [match("492484", "75647", "2027-01-11T21:15:00.000Z", "core", "Same satellite constraint.")] },
  ],
});
const around = (over: Partial<AroundAbstract> = {}): AroundAbstract => ({ abstract: talkSummary(), abstractTrackIds: [], pools, layout: null, ...over });
const shown = (a: AroundAbstract) => renderApp(<SchedulePicksView around={a} sessions={sessions} />).container;

test("the picks are grouped by day, then by time slot, earliest first, each slot's sessions in the API's order", () => {
  const view = shown(around());
  expect(within(view).getByText("Picked for your abstract: up to two sessions in each time slot")).toBeInTheDocument();
  expect(within(view).getAllByRole("heading").map((h) => [h.tagName, h.textContent])).toEqual([
    ["H2", "Monday, January 11, 2027"],
    ["H3", "2:00 PM"],
    ["H2", "Tuesday, January 12, 2027"],
    ["H3", "8:30 AM"],
  ]);
  expect(within(view).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/sessions/75647", "/sessions/76096", "/sessions/77136"]);
});

test("each recommended session says whether it is a close or unexpected match, the reason and when its related talk is", () => {
  const [, first, second] = within(shown(around())).getAllByRole("listitem");
  expect(first).toHaveTextContent("Unexpected match");
  expect(first).toHaveTextContent("Related talk at 8:30 AM");
  expect(first).toHaveTextContent("Lightning climatology uses the same records.");
  expect(second).toHaveTextContent("Close match");
  expect(second).toHaveTextContent("Related talk at 9:00 AM");
  expect(second).toHaveTextContent("Both count a record year of severe weather.");
});

test("with no time slot the matching API lists a session for, it shows nothing, so its outline is empty", () => {
  expect(shown(around({ pools: aroundPools({}) })).textContent).toBe("");
});

test("the picks draw no gold outline of their own: the change point draws the one outline", () => {
  for (const a of [around(), around({ pools: null })]) expect(shown(a).querySelector("section")).toBeNull();
});

test("when the matching API cannot answer, one line says so", () => {
  expect(shown(around({ pools: null })).textContent).toBe("The matching API cannot answer right now, so no sessions are recommended around your abstract.");
});

test("with no abstract, one line says so", () => {
  renderApp(<SchedulePicksView around={{ abstract: null, abstractTrackIds: [], pools: null, layout: null }} sessions={sessions} />);
  expect(screen.getByText("The demo has no abstract to recommend sessions around yet.")).toBeInTheDocument();
});
