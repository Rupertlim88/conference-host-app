import assert from "node:assert/strict";
import test from "node:test";

import { abstractsBy, conference, people, search, sessions, talks, talksOf, timeBlocks, tracks } from "../site/programme.ts";

test("every session has at least one talk", () => {
  for (const s of sessions) assert.ok(talksOf(s.id).length > 0, s.id);
});

test("ids are unique, and so are abstract numbers", () => {
  for (const list of [tracks, sessions, talks]) {
    const ids = list.map((x) => x.id);
    assert.equal(new Set(ids).size, ids.length);
  }
  const numbers = talks.map((t) => t.number);
  assert.equal(new Set(numbers).size, numbers.length);
});

test("every talk's session exists, and every session's topics exist", () => {
  const sessionIds = new Set(sessions.map((s) => s.id));
  const trackIds = new Set(tracks.map((t) => t.id));
  for (const t of talks) assert.ok(sessionIds.has(t.sessionId), t.id);
  for (const s of sessions) {
    assert.ok(s.trackIds.length > 0, s.id);
    for (const id of s.trackIds) assert.ok(trackIds.has(id), `${s.id} ${id}`);
  }
});

test("session and talk times fall on the conference days, and each talk within its session", () => {
  const days = new Set(conference.days);
  for (const s of sessions) {
    assert.ok(days.has(s.day), s.id);
    assert.equal(s.start.slice(0, 10), s.day, s.id);
    assert.ok(s.end > s.start, s.id);
  }
  const byId = new Map(sessions.map((s) => [s.id, s]));
  for (const t of talks) {
    const s = byId.get(t.sessionId)!;
    assert.ok(days.has(t.start.slice(0, 10)), t.id);
    assert.ok(t.start >= s.start && t.start < s.end, t.id);
  }
});

test("the programme has depth and variety: at least 60 talks over at least 4 topics", () => {
  assert.ok(talks.length >= 60);
  const topics = new Set(talks.flatMap((t) => sessions.find((s) => s.id === t.sessionId)!.trackIds));
  assert.ok(topics.size >= 4);
});

test("no abstract text is kept, since ACR restricts its reuse; each talk links to its abstract on ACR's site", () => {
  for (const t of talks) {
    assert.equal(t.abstract, null, t.id);
    assert.match(t.url, /^https:\/\/acrabstracts\.org\/abstract\//, t.id);
    assert.ok(t.authors.length > 0, t.id);
  }
});

test("time blocks hold every session of their day once", () => {
  for (const day of conference.days) {
    const inBlocks = timeBlocks(day).flatMap((b) => b.sessions.map((s) => s.id));
    assert.deepEqual(inBlocks.sort(), sessions.filter((s) => s.day === day).map((s) => s.id).sort());
  }
});

test("abstracts can be listed by number or by title, each talk once", () => {
  const byNumber = abstractsBy("number");
  const byTitle = abstractsBy("title");
  assert.equal(byNumber.length, talks.length);
  assert.equal(byTitle.length, talks.length);
  assert.ok(byNumber.every((t, i) => i === 0 || byNumber[i - 1]!.number.localeCompare(t.number) <= 0));
  assert.ok(byTitle.every((t, i) => i === 0 || byTitle[i - 1]!.title.localeCompare(t.title) <= 0));
});

test("presenters are listed once each, with their talks", () => {
  const names = people().map((p) => p.name);
  assert.ok(names.length > 0);
  assert.equal(new Set(names).size, names.length);
  for (const p of people()) assert.ok(p.talks.length > 0, p.name);
});

test("search finds sessions and talks holding every word", () => {
  const first = sessions[0]!;
  const word = first.title.split(" ")[0]!;
  assert.ok(search(word).sessions.some((s) => s.id === first.id));
  const talk = talks[0]!;
  assert.ok(search(talk.authors[0]!.name).talks.some((t) => t.id === talk.id));
  assert.deepEqual(search(" "), { sessions: [], talks: [] });
});
