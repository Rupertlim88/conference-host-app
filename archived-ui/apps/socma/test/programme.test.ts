import assert from "node:assert/strict";
import test from "node:test";

import { conference, people, search, sessions, talks, talksOf, timeBlocks, tracks } from "../site/programme.ts";

test("every session has at least one talk or a description, or is marked as listed without details", () => {
  for (const s of sessions) {
    const hasDetails = talksOf(s.id).length > 0 || (s.description ?? "").length > 0;
    assert.ok(hasDetails !== (s.detailsPublic === false), s.id);
  }
});

test("ids are unique", () => {
  for (const list of [tracks, sessions, talks]) {
    const ids = list.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("every talk's session exists, and every session's tracks exist", () => {
  const sessionIds = new Set(sessions.map((s) => s.id));
  const trackIds = new Set(tracks.map((t) => t.id));
  for (const t of talks) assert.ok(sessionIds.has(t.sessionId), t.id);
  for (const s of sessions) for (const id of s.trackIds) assert.ok(trackIds.has(id), `${s.id} ${id}`);
});

test("session and talk times fall on the conference days", () => {
  const days = new Set(conference.days);
  for (const s of sessions) {
    assert.ok(days.has(s.day), s.id);
    assert.equal(s.start.slice(0, 10), s.day, s.id);
    assert.ok(s.end >= s.start, s.id); // an item listed with only a start time ends when it starts
  }
  for (const t of talks) if (t.start) assert.ok(days.has(t.start.slice(0, 10)), t.id);
});

test("time blocks hold every session of their day once", () => {
  for (const day of conference.days) {
    const inBlocks = timeBlocks(day).flatMap((b) => b.sessions.map((s) => s.id));
    assert.deepEqual(inBlocks.sort(), sessions.filter((s) => s.day === day).map((s) => s.id).sort());
  }
});

test("people lists each author once, with their talks", () => {
  const names = people().map((p) => p.name);
  assert.equal(new Set(names).size, names.length);
  for (const p of people()) assert.ok(p.talks.length > 0, p.name);
});

test("search finds a session by a word of its title", () => {
  const first = sessions[0]!;
  const word = first.title.split(" ")[0]!;
  assert.ok(search(word).sessions.some((s) => s.id === first.id));
  assert.deepEqual(search(" "), { sessions: [], talks: [] });
});
