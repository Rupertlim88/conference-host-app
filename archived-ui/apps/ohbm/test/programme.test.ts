import assert from "node:assert/strict";
import test from "node:test";

import { at, conference, search, sessionById, sessions, sessionsInTrack, sessionsOn, talks, talksIn, timeBlocks, trackById, tracks } from "../site/programme.ts";

test("every session has at least one talk, unless the edition's talk lists are not public", () => {
  for (const session of sessions) {
    assert.ok(talksIn(session.id).length > 0 || !conference.talkListsPublic, `${session.id} has no talks`);
  }
});

test("ids are unique across days, tracks, sessions and talks", () => {
  const ids = [...tracks.map((t) => t.id), ...sessions.map((s) => s.id), ...talks.map((t) => t.id)];
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(conference.days).size, conference.days.length);
});

test("every talk's session exists, and every session's tracks exist", () => {
  for (const talk of talks) assert.ok(sessionById(talk.sessionId), `${talk.id} points to a missing session`);
  for (const session of sessions) {
    assert.ok(session.trackIds.length > 0, `${session.id} has no track`);
    for (const id of session.trackIds) assert.ok(trackById(id), `${session.id} points to a missing track`);
  }
});

test("session and talk times fall on the conference days, and each talk within its session", () => {
  for (const session of sessions) {
    assert.ok(conference.days.includes(session.day), `${session.id} is not on a conference day`);
    assert.ok(!Number.isNaN(at(session.day, session.start).getTime()), `${session.id} has a bad start`);
  }
  for (const talk of talks) {
    const session = sessionById(talk.sessionId)!;
    assert.ok(talk.start >= session.start, `${talk.id} starts before its session`);
    assert.ok(session.end < session.start || talk.start < session.end, `${talk.id} starts after its session ends`);
  }
});

test("the programme reads as days, tracks and time blocks", () => {
  assert.ok(tracks.length >= 4);
  for (const day of conference.days) assert.ok(sessionsOn(day).length > 0, `${day} has no sessions`);
  for (const track of tracks) assert.ok(sessionsInTrack(track.id).length > 0, `${track.id} has no sessions`);
  const blocks = timeBlocks();
  assert.equal(blocks.flatMap((b) => b.sessions).length, sessions.length);
});

test("an hour on a conference day is read in the conference's own time zone", () => {
  const day = conference.days[0]!;
  assert.equal(at(day, "09:00").toISOString().slice(0, 10), day);
});

test("search finds sessions and talks by a word in their title, ignoring case", () => {
  const session = sessions[0]!;
  const word = session.title.split(/\s+/).find((w) => w.length > 4)!;
  assert.ok(search(word.toUpperCase()).sessions.some((s) => s.id === session.id));
  assert.deepEqual(search("  "), { sessions: [], talks: [] });
});
