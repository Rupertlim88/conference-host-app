import assert from "node:assert/strict";
import { test } from "node:test";

import { pageOf } from "../page.mjs";
import { matchesOf } from "../report.mjs";
import { report } from "./fixture.mjs";

const abstracts = {
  100: { title: "Tree rings as a yearly climate record", text: "Rings grow once a year." },
  101: { title: "Lake sediments as a yearly record", text: "Mud settles in yearly layers." },
};
const html = pageOf(matchesOf(report), abstracts);
const data = JSON.parse(html.match(/<script type="application\/json" id="graph-data">([\s\S]*?)<\/script>/)[1]);

test("the picture is drawn in 3D on a canvas, with no words on it", () => {
  assert.match(html, /<canvas/);
  assert.doesNotMatch(html, /<svg|<text/);
});

test("each talk carries what its panel opens: its title, its abstract, and what the API said", () => {
  assert.equal(data.abstract.text, "Rings grow once a year.");
  assert.equal(data.matches.length, 2);
  assert.deepEqual(
    { id: data.matches[0].id, text: data.matches[0].text, kind: data.matches[0].kind, otherSide: data.matches[0].otherSide },
    { id: "101", text: "Mud settles in yearly layers.", kind: "core", otherSide: "Reads yearly mud layers." },
  );
  assert.equal(data.matches[1].text, null);
  for (const m of data.matches) assert.ok(Number.isFinite(m.x + m.y + m.z));
});

test("text from the report can never break out of the page or become markup", () => {
  const sneaky = structuredClone(report);
  sneaky.places[0].verdicts[0].titles[1] = "</script><script>alert(1)</script>";
  const page = pageOf(matchesOf(sneaky), {});
  assert.doesNotMatch(page, /<\/script><script>alert/);
  assert.doesNotMatch(page, /innerHTML/);
  assert.match(page, /textContent/);
});

test("the page needs nothing from outside, so it opens anywhere, even offline", () => {
  assert.doesNotMatch(html, /src="http|href="http|@import|fetch\(/);
});

test("screen readers get the matches as a list, which is not shown on screen", () => {
  assert.match(html, /class="sr-only"[\s\S]*2 matches among 4 talks/);
  assert.equal((html.match(/<li>/g) ?? []).length, 2);
});

test("an abstract with no matches says so", () => {
  const none = pageOf(matchesOf({ ...report, places: [{ ...report.places[0], verdicts: [] }] }), {});
  assert.match(none, /No matches among 4 talks/);
});
