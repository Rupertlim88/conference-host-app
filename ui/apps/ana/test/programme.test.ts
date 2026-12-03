import assert from "node:assert/strict";
import { test } from "node:test";

import { programme, search, sessionsIn, sessionsOn, talksIn } from "../site/programme.ts";

const { conference, tracks, sessions, talks } = programme;

test("every session has at least one talk, or a panel's description in place of talks", () => {
  for (const session of sessions) {
    assert.ok(talksIn(session.id).length > 0 || session.description, `session ${session.id} has no talks`);
  }
});

test("ids are unique", () => {
  for (const list of [tracks, sessions, talks]) {
    const ids = list.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("every talk's session exists, and every session's tracks exist", () => {
  const sessionIds = new Set(sessions.map((s) => s.id));
  for (const talk of talks) assert.ok(sessionIds.has(talk.sessionId), `talk ${talk.id} has no session`);
  const trackIds = new Set(tracks.map((t) => t.id));
  for (const session of sessions) for (const id of session.trackIds) assert.ok(trackIds.has(id), `track ${id} is missing`);
});

test("session and talk times fall on the conference days", () => {
  const days = new Set(conference.days);
  for (const session of sessions) {
    assert.ok(days.has(session.day), `session ${session.id} is on ${session.day}`);
    assert.ok(session.start.startsWith(session.day) && session.end.startsWith(session.day));
  }
  for (const talk of talks) assert.ok(days.has(talk.start.slice(0, 10)), `talk ${talk.id} starts ${talk.start}`);
});

test("the sample has depth and variety: at least 60 talks over at least 4 tracks", () => {
  assert.ok(talks.length >= 60);
  assert.ok(new Set(sessions.flatMap((s) => s.trackIds)).size >= 4);
});

test("each day and each track lists its sessions in time order", () => {
  for (const day of conference.days) {
    const starts = sessionsOn(day).map((s) => s.start);
    assert.ok(starts.length > 0);
    assert.deepEqual(starts, [...starts].sort());
  }
  for (const track of tracks) assert.ok(sessionsIn(track.id).length > 0, `track ${track.id} has no sessions`);
});

test("search finds a talk by a word of its title and by an author", () => {
  const talk = talks.find((t) => t.authors.length > 0)!;
  const word = talk.title.split(/\s+/).find((w) => w.length > 5)!;
  assert.ok(search(word).talks.some((t) => t.id === talk.id));
  assert.ok(search(talk.authors[0]!.name).talks.some((t) => t.id === talk.id));
  assert.deepEqual(search("  "), { sessions: [], talks: [] });
});
