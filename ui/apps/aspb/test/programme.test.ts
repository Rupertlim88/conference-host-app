import assert from "node:assert/strict";
import { test } from "node:test";

import { conference, sessions, talks, tracks } from "../site/programme.ts";

test("every session has at least one talk, or a description where its talks are not public", () => {
  for (const session of sessions) {
    const own = talks.filter((t) => t.sessionId === session.id);
    assert.ok(
      own.length > 0 || (session.description ?? "").length > 0,
      session.id,
    );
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
  for (const talk of talks) assert.ok(sessionIds.has(talk.sessionId), talk.id);
  const trackIds = new Set(tracks.map((t) => t.id));
  for (const session of sessions)
    for (const id of session.trackIds) assert.ok(trackIds.has(id), session.id);
});

test("every session and talk time falls on a conference day", () => {
  const days = new Set(conference.days);
  for (const session of sessions) {
    assert.ok(days.has(session.day), session.id);
    for (const time of [session.start, session.end])
      if (time) assert.equal(time.slice(0, 10), session.day, session.id);
  }
  for (const talk of talks)
    if (talk.start) assert.ok(days.has(talk.start.slice(0, 10)), talk.id);
});

test("every track has a session", () => {
  for (const track of tracks)
    assert.ok(
      sessions.some((s) => s.trackIds.includes(track.id)),
      track.id,
    );
});
