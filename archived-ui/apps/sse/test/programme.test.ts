import assert from "node:assert/strict";
import { test } from "node:test";

import {
  blocksOn,
  conference,
  search,
  sessions,
  talks,
  tracks,
} from "../site/programme.ts";

test("every session of a kind that holds talks has at least one talk", () => {
  const talkKinds = new Set(tracks.filter((t) => t.hasTalks).map((t) => t.id));
  const withTalks = sessions.filter((s) =>
    s.trackIds.some((id) => talkKinds.has(id)),
  );
  assert.ok(withTalks.length > 100);
  for (const session of withTalks)
    assert.ok(
      talks.some((t) => t.sessionId === session.id),
      session.id,
    );
});

test("ids are unique", () => {
  for (const list of [tracks, sessions, talks]) {
    const ids = list.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("every talk's session exists, and every session's kind exists", () => {
  const sessionIds = new Set(sessions.map((s) => s.id));
  for (const talk of talks) assert.ok(sessionIds.has(talk.sessionId), talk.id);
  const trackIds = new Set(tracks.map((t) => t.id));
  for (const session of sessions)
    for (const id of session.trackIds) assert.ok(trackIds.has(id), session.id);
});

test("every session and talk time falls on a conference day, and each talk within its session", () => {
  const days = new Set(conference.days);
  for (const session of sessions) {
    assert.ok(days.has(session.day), session.id);
    assert.equal(session.start.slice(0, 10), session.day, session.id);
    assert.equal(session.end.slice(0, 10), session.day, session.id);
  }
  for (const talk of talks) {
    if (!talk.start) continue;
    const session = sessions.find((s) => s.id === talk.sessionId)!;
    assert.ok(days.has(talk.start.slice(0, 10)), talk.id);
    assert.ok(talk.start >= session.start && talk.start < session.end, talk.id);
  }
});

test("a day's time blocks hold every session of that day, in time order", () => {
  for (const day of conference.days) {
    const blocks = blocksOn(day);
    assert.equal(
      blocks.flatMap((b) => b.sessions).length,
      sessions.filter((s) => s.day === day).length,
    );
    const starts = blocks.map((b) => b.start);
    assert.deepEqual(starts, [...starts].sort());
  }
});

test("search finds a talk by a word of its title, ignoring case", () => {
  const talk = talks[0]!;
  const word = talk.title.split(" ").find((w) => w.length > 6)!;
  assert.ok(search(word.toUpperCase()).talks.some((t) => t.id === talk.id));
});
