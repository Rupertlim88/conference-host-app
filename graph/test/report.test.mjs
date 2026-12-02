import assert from "node:assert/strict";
import { test } from "node:test";

import { matchesOf } from "../report.mjs";
import { report } from "./fixture.mjs";

test("the graph takes the abstract and every match among the tester's talks, best first", () => {
  const graph = matchesOf(report);
  assert.deepEqual(graph.abstract, { id: "100", title: "Tree rings as a yearly climate record" });
  assert.equal(graph.talks, 4);
  assert.deepEqual(graph.matches.map((m) => m.id), ["101", "102"]);
  assert.deepEqual(graph.matches[1], {
    id: "102",
    title: "Ice cores <dated> by ash & acid",
    kind: "unexpected",
    shared: ["technique"],
    score: 0.71,
    mainSide: "Counts yearly layers.",
    otherSide: "Counts yearly layers in ice.",
  });
});

test("an abstract with no matches still has its graph, with no title the API has not given", () => {
  const none = { ...report, places: [{ ...report.places[0], verdicts: [] }] };
  const graph = matchesOf(none);
  assert.deepEqual(graph.abstract, { id: "100", title: null });
  assert.deepEqual(graph.matches, []);
  assert.equal(graph.talks, 4);
});

test("a report that is not one is refused, saying why", () => {
  assert.throws(() => matchesOf({ abstract: "100" }), /not a report/);
  assert.throws(() => matchesOf({ ...report, places: [report.places[1]] }), /no related talks/);
});
