import assert from "node:assert/strict";
import { test } from "node:test";

import { pageOf } from "../page.mjs";
import { matchesOf } from "../report.mjs";
import { report } from "./fixture.mjs";

const html = pageOf(matchesOf(report));

test("the page draws the abstract and one dot and one line for each match, each leading to its details", () => {
  assert.match(html, /<svg[\s>]/);
  assert.equal((html.match(/class="match-dot/g) ?? []).length, 2);
  assert.equal((html.match(/class="link /g) ?? []).length, 2);
  assert.match(html, /href="#m-101"/);
  assert.match(html, /id="m-101"/);
  assert.match(html, /Reads yearly mud layers\./);
});

test("the page says what kind each match is: the field, and what the two share", () => {
  assert.match(html, /class="link unexpected technique"/);
  assert.match(html, /class="link core both"/);
  assert.match(html, /2 matches among 4 talks/);
});

test("text from the report is shown as text, never as markup", () => {
  assert.match(html, /Ice cores &lt;dated&gt; by ash &amp; acid/);
  assert.doesNotMatch(html, /<dated>/);
});

test("the page needs nothing from outside, so it opens anywhere, even offline", () => {
  assert.doesNotMatch(html, /<script|src="http|href="http|@import/);
});

test("an abstract with no matches says so", () => {
  const none = pageOf(matchesOf({ ...report, places: [{ ...report.places[0], verdicts: [] }] }));
  assert.match(none, /No matches among 4 talks/);
});

test("each dot carries the match's number, the same as its place in the list below", () => {
  assert.match(html, /<text class="dot-number"[^>]*>1<\/text>/);
  assert.match(html, /<text class="dot-number"[^>]*>2<\/text>/);
});

test("the picture leaves room beside the dots for their labels", () => {
  const [x, , width] = html.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  assert.ok(x < 0 && x + width > 1000);
});
