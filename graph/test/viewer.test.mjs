import assert from "node:assert/strict";
import { test } from "node:test";

import { pick, project, sharing } from "../viewer.mjs";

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

