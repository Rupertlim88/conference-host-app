import assert from "node:assert/strict";
import { test } from "node:test";

import { clock, frame, pick, project, sharing, summaryOf } from "../viewer.mjs";

const view = { yaw: 0, pitch: 0, distance: 1000, target: { x: 0, y: 0, z: 0 }, width: 400, height: 800 };

test("the point the camera looks at is drawn in the middle of the screen", () => {
  const p = project({ x: 0, y: 0, z: 0 }, view);
  assert.equal(p.x, 200);
  assert.equal(p.y, 400);
});

test("a talk nearer the camera is drawn larger than one farther away", () => {
  const near = project({ x: 0, y: 0, z: -300 }, view);
  const far = project({ x: 0, y: 0, z: 300 }, view);
  assert.ok(near.scale > far.scale);
});

test("a tap picks the talk under the finger, the nearest one when two overlap, and nothing on empty space", () => {
  const dots = [
    { id: "back", x: 100, y: 100, r: 20, depth: 900 },
    { id: "front", x: 105, y: 100, r: 20, depth: 600 },
    { id: "alone", x: 300, y: 300, r: 20, depth: 800 },
  ];
  assert.equal(pick(dots, 104, 102)?.id, "front");
  assert.equal(pick(dots, 305, 298)?.id, "alone");
  assert.equal(pick(dots, 200, 200), null);
});

test("while a panel covers part of the screen, the talk looked at is drawn in the part left open", () => {
  const p = project({ x: 0, y: 0, z: 0 }, { ...view, shift: { x: -100, y: -200 } });
  assert.equal(p.x, 100);
  assert.equal(p.y, 200);
});

test("each match says in words what the two talks share, as the API's contract names the sides", () => {
  assert.equal(sharing(["intent"]), "Same aim, different technique");
  assert.equal(sharing(["technique"]), "Same technique, different aim");
  assert.equal(sharing(["intent", "technique"]), "Same aim and same technique");
});

test("a pasted abstract's match names no shared aim or technique, so it says nothing of them", () => {
  assert.equal(sharing([]), null);
});

test("the panel and screen readers say how many matches there are among how many talks, or that there are none", () => {
  assert.equal(summaryOf({ talks: 12, matches: [{}, {}] }), "2 matches among 12 talks");
  assert.equal(summaryOf({ talks: 12, matches: [{}] }), "1 match among 12 talks");
  assert.equal(summaryOf({ talks: 12, matches: [] }), "No matches among 12 talks");
});

test("the time waited for the matching API is shown in minutes and seconds", () => {
  assert.equal(clock(0), "0:00");
  assert.equal(clock(42), "0:42");
  assert.equal(clock(65), "1:05");
  assert.equal(clock(3601), "60:01");
});


test("choosing a match frames it and the abstract together, farther back the farther apart they are", () => {
  const near = frame({ x: 0, y: 0, z: 0 }, { x: 100, y: 0, z: 0 });
  const far = frame({ x: 0, y: 0, z: 0 }, { x: 400, y: 0, z: 0 });
  assert.deepEqual(near.target, { x: 50, y: 0, z: 0 });
  assert.ok(far.distance > near.distance);
});

test("choosing a match turns the camera so the match is seen beside the abstract, not behind it", () => {
  for (const node of [{ x: 300, y: 40, z: 0 }, { x: 0, y: 0, z: 300 }, { x: -200, y: 0, z: -250 }]) {
    const { yaw } = frame({ x: 0, y: 0, z: 0 }, node);
    const p = project(node, { ...view, yaw, pitch: 0, target: { x: 0, y: 0, z: 0 } });
    assert.ok(Math.abs(p.depth - view.distance) < 1e-6, `depth ${p.depth}`);
  }
});
