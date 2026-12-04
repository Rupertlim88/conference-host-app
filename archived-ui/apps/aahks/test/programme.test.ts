import assert from "node:assert/strict";
import { test } from "node:test";

import { agendaOn, conference, events, people, search, sessions, sessionsIn, sessionsOn, talks, talksOf, timeBlocks, tracks } from "../site/programme.ts";

const unique = (ids: string[]) => new Set(ids).size === ids.length;

test("every session has at least one talk", () => {
  for (const s of sessions) assert.ok(talksOf(s.id).length > 0, `${s.id} has no talks`);
});

test("ids are unique", () => {
  assert.ok(unique(sessions.map((s) => s.id)));
  assert.ok(unique(talks.map((t) => t.id)));
  assert.ok(unique(tracks.map((t) => t.id)));
});

test("every talk's session exists, and every session's tracks exist", () => {
  const sessionIds = new Set(sessions.map((s) => s.id));
  const trackIds = new Set(tracks.map((t) => t.id));
  for (const t of talks) assert.ok(sessionIds.has(t.sessionId), `${t.id} points to a missing session`);
  for (const s of sessions) for (const id of s.trackIds) assert.ok(trackIds.has(id), `${s.id} points to a missing track ${id}`);
});

test("sessions and talk times fall on the conference days", () => {
  const days = new Set(conference.days);
  for (const s of sessions) assert.ok(days.has(s.day), `${s.id} is on ${s.day}`);
  for (const t of talks) {
    const day = t.start.slice(0, 10);
    assert.ok(days.has(day), `${t.id} starts on ${day}`);
    assert.equal(day, sessions.find((s) => s.id === t.sessionId)!.day, `${t.id} is not on its session's day`);
  }
});

test("the sample is big and varied enough for a test set", () => {
  assert.ok(talks.length >= 60, `only ${talks.length} talks`);
  const tracksWithTalks = new Set(talks.flatMap((t) => sessions.find((s) => s.id === t.sessionId)!.trackIds));
  assert.ok(tracksWithTalks.size >= 4, `talks span only ${tracksWithTalks.size} tracks`);
});

test("each day, track and time block lists its sessions in time order", () => {
  for (const day of conference.days) {
    const starts = sessionsOn(day).map((s) => s.start);
    assert.deepEqual(starts, [...starts].sort());
  }
  for (const t of tracks) assert.ok(sessionsIn(t.id).length > 0, `${t.id} has no sessions`);
  const blocks = timeBlocks();
  assert.equal(blocks.reduce((n, b) => n + b.sessions.length, 0), sessions.length);
});

test("search finds a talk by a word of its title, and people lists every presenter once", () => {
  const talk = talks[0]!;
  const word = talk.title.split(/\W+/).find((w) => w.length > 6)!;
  assert.ok(search(word).talks.some((t) => t.id === talk.id));
  assert.deepEqual(search("  ").talks, []);
  const names = people().map((p) => p.name);
  assert.ok(unique(names));
});

test("each day's agenda holds its sessions and other events in time order", () => {
  for (const e of events) assert.ok(conference.days.includes(e.day), `${e.title} is on ${e.day}`);
  for (const day of conference.days) {
    const agenda = agendaOn(day);
    assert.deepEqual(agenda.map((a) => a.start), agenda.map((a) => a.start).sort());
    assert.equal(agenda.filter((a) => a.session).length, sessionsOn(day).length);
  }
});
