import assert from "node:assert/strict";
import { test } from "node:test";

import { conference, people, search, session, sessions, sessionsIn, sessionsOn, talk, talks, talksIn, tracks } from "../site/programme.ts";

test("every session has at least one talk", () => {
  for (const s of sessions) assert.ok(talksIn(s.id).length > 0, `${s.id} has no talks`);
});

test("session, talk and track ids are unique", () => {
  for (const list of [sessions, talks, tracks]) assert.equal(new Set(list.map((x) => x.id)).size, list.length);
});

test("every talk's session exists, and every session's tracks exist", () => {
  for (const t of talks) assert.ok(session(t.sessionId), `${t.id} points at a missing session`);
  for (const s of sessions) for (const id of s.trackIds) assert.ok(tracks.some((tr) => tr.id === id), `${s.id} has unknown track ${id}`);
});

test("talk times fall on the conference days, inside their session", () => {
  for (const t of talks) {
    const s = session(t.sessionId)!;
    assert.ok(conference.days.includes(s.day), `${t.id} is on ${s.day}`);
    assert.ok(t.start >= s.start && t.start < s.end, `${t.id} starts at ${t.start}, outside ${s.start}–${s.end}`);
  }
});

test("there are at least 60 talks with abstracts, over at least four tracks", () => {
  const withAbstract = talks.filter((t) => t.abstract);
  assert.ok(withAbstract.length >= 60);
  assert.ok(new Set(withAbstract.flatMap((t) => session(t.sessionId)!.trackIds)).size >= 4);
});

test("the programme holds no email addresses", () => {
  assert.doesNotMatch(JSON.stringify({ sessions, talks }), /[\w.+-]+@[\w-]+\.[\w.]+/);
});

test("a day lists its sessions in time order, and a track lists only its own", () => {
  const day = sessionsOn(conference.days[0]!);
  assert.ok(day.length > 0);
  assert.deepEqual(day.map((s) => s.start), [...day.map((s) => s.start)].sort());
  for (const s of sessionsIn("panels")) assert.ok(s.trackIds.includes("panels"));
});

test("people are gathered from the talks, each with their talks", () => {
  const first = talks[0]!;
  const author = people.find((p) => p.name === first.authors[0]!.name);
  assert.ok(author && author.talkIds.includes(first.id));
});

test("search finds sessions, talks and people by any word, ignoring case", () => {
  const first = talks[0]!;
  const found = search(first.title.split(" ").slice(0, 2).join(" ").toUpperCase());
  assert.ok(found.talks.some((t) => t.id === first.id));
  assert.ok(search(first.authors[0]!.name).people.length > 0);
  assert.deepEqual(search("  "), { sessions: [], talks: [], people: [] });
  assert.equal(talk("no-such-talk"), undefined);
});
