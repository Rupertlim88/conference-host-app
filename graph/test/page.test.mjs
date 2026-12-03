import assert from "node:assert/strict";
import { test } from "node:test";

import { graphPage } from "../page.mjs";

const html = graphPage();
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

test("a header bar holds the title, the public-data badge, the conference list, the control that chooses what the graph shows, and the legend", () => {
  assert.match(html, /<header[\s\S]*Matches graph[\s\S]*Public data only[\s\S]*<\/header>/);
  assert.match(html, /<header[\s\S]*<select id="conference" aria-label="Conference" hidden>[\s\S]*From the test set[\s\S]*Paste an abstract[\s\S]*<select id="asker"[\s\S]*<\/header>/);
  for (const key of ["The abstract", "Same field", "Different field", "Same aim", "Same technique", "Both"]) {
    assert.match(html, new RegExp(`</i>${key}<`));
  }
});

test("the 3D scene is drawn on a canvas with no labels, live counts sit in its corner, and a side panel holds the details", () => {
  assert.match(html, /<canvas id="graph"/);
  assert.doesNotMatch(html, /<svg|<text/);
  assert.match(html, /id="counts"/);
  assert.match(html, /<aside id="panel" aria-live="polite"/);
});

test("the page carries no data of its own: it asks the host app that serves it, on its own address", () => {
  assert.doesNotMatch(html, /<script type=/);
  assert.match(script, /\/api\/trpc\//);
  assert.doesNotMatch(script, /https?:\/\//);
});

test("its drawing is inline, and every function it calls is there, so it runs with nothing from a module", () => {
  for (const name of ["placeAround", "project", "pick", "sharing", "summaryOf", "clock", "frame", "viewer", "isAnswer", "askHost", "untilJudged", "abstractInAddress", "cleanText", "start"]) {
    assert.match(script, new RegExp(`function ${name}\\(`), name);
  }
  assert.doesNotThrow(() => new Function(script));
  assert.match(script, /start\(viewer\(\)\);\s*$/);
});

test("text is only ever set as text, never as markup", () => {
  assert.doesNotMatch(html, /innerHTML|insertAdjacentHTML|document\.write/);
  assert.match(script, /textContent/);
});

test("the page loads nothing from elsewhere but its fonts, from Google Fonts, with the device's own fonts behind them", () => {
  const outside = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map((m) => new URL(m[1]).host);
  assert.ok(outside.length > 0);
  for (const host of outside) assert.ok(["fonts.googleapis.com", "fonts.gstatic.com"].includes(host), host);
  assert.doesNotMatch(html, /<script src=|@import/);
  assert.match(html, /"IBM Plex Sans", system-ui/);
  assert.match(html, /"IBM Plex Mono", ui-monospace/);
});

test("screen readers get a summary and the matches as a list, which is not shown on screen", () => {
  assert.match(html, /<div class="sr-only" aria-live="polite"><p id="spoken"><\/p><ol id="spoken-matches"><\/ol><\/div>/);
});

test("the page the AMS UI serves is this page as built, so a change here is built before it is served", async () => {
  const { graphPageHtml } = await import("../page.built.mjs");
  assert.equal(graphPageHtml, html, "the built page is out of date: run npm run graph-page");
});
