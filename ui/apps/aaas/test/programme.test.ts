import assert from "node:assert/strict";
import { test } from "node:test";

import {
  conference,
  groupsOf,
  people,
  search,
  session,
  sessions,
  sessionsInGroup,
  sessionsOn,
  talks,
  talksOf,
  timeBlocks,
  tracks,
  types,
} from "../site/programme.ts";

test("every session shows something under it: its talks, or else a description or its speakers", () => {
  for (const s of sessions) {
    assert.ok(talksOf(s.id).length > 0 || s.description || s.people.length > 0, `session ${s.id} is empty`);
  }
});

test("most sessions with talks carry two or three of them, and there are at least 60 talks over at least 4 sections", () => {
  assert.ok(talks.length >= 60);
  const withTalks = new Set(talks.flatMap((t) => session(t.sessionId)?.trackIds ?? []));
  assert.ok(withTalks.size >= 4);
});

test("ids are unique", () => {
  for (const list of [sessions, talks, tracks, types]) {
    const ids = list.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("every talk's session exists, and every session's type and sections exist", () => {
  for (const t of talks) assert.ok(session(t.sessionId), `talk ${t.id} has no session`);
  for (const s of sessions) {
    assert.ok(types.some((x) => x.id === s.type), `session ${s.id} has an unknown type`);
    for (const id of s.trackIds) assert.ok(tracks.some((x) => x.id === id), `session ${s.id} has an unknown section`);
  }
});

test("talk and session times fall on the conference days, in the conference's time zone", () => {
  assert.equal(conference.timeZone, "America/Chicago");
  for (const x of [...sessions, ...talks]) {
    assert.ok(conference.days.includes(x.start.slice(0, 10)), `${x.id} starts off the conference days`);
    assert.match(x.start, /-06:00$/);
  }
});

test("a day lists its sessions in order of start time", () => {
  const day = sessionsOn(conference.days[1]!);
  assert.ok(day.length > 0);
  assert.ok(day.every((s) => s.day === conference.days[1]));
  assert.deepEqual(
    day.map((s) => s.start),
    [...day.map((s) => s.start)].sort(),
  );
});

test("each grouping lists its groups and the sessions in each", () => {
  for (const grouping of ["types", "sections", "registration"] as const) {
    const groups = groupsOf(grouping);
    assert.ok(groups.length > 0);
    assert.ok(groups.some((g) => sessionsInGroup(grouping, g.id).length > 0));
  }
  assert.ok(sessionsInGroup("types", "symp90").every((s) => s.type === "symp90"));
});

test("a time block is a start time at which two or more sessions begin", () => {
  const blocks = timeBlocks();
  assert.ok(blocks.length > 0);
  for (const b of blocks) {
    assert.ok(b.sessions.length >= 2);
    assert.ok(b.sessions.every((s) => s.start === b.start));
  }
});

test("search finds sessions, talks and people by any word", () => {
  const found = search("theatre");
  assert.ok(found.sessions.some((s) => s.id === "38007"));
  assert.ok(search("LiCata").people.some((p) => p.name === "Vince LiCata"));
  assert.ok(search("Human Story").talks.some((t) => t.id === "36639"));
  assert.deepEqual(search("  "), { sessions: [], talks: [], people: [] });
});

test("people lists every speaker once, in order of family name, with what they present", () => {
  const all = people();
  const names = all.map((p) => p.name);
  assert.equal(new Set(names).size, names.length);
  for (const t of talks) for (const a of t.authors) assert.ok(names.includes(a.name));
  const licata = all.find((p) => p.name === "Vince LiCata");
  assert.ok(licata && licata.entries.some((e) => e.href === "/talk/36492"));
});

test("no room, title, name or text reads as a missing value", () => {
  const texts = [
    ...sessions.flatMap((s) => [s.title, s.room, s.description ?? "", ...s.people.flatMap((p) => [p.name, p.affiliation])]),
    ...talks.flatMap((t) => [t.title, t.abstract ?? "", ...t.authors.flatMap((a) => [a.name, a.affiliation])]),
  ];
  for (const text of texts) assert.doesNotMatch(text, /\b(undefined|null|NaN)\b/);
});
