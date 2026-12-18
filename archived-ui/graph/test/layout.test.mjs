import assert from "node:assert/strict";
import { test } from "node:test";

import { placeAround } from "../layout.mjs";

const matches = [
  { id: "a", score: 0.9 },
  { id: "b", score: 0.5 },
  { id: "c", score: 0.7 },
];
const distance = (n) => Math.hypot(n.x, n.y, n.z);

test("the abstract sits in the middle, and each match around it in space, the best nearest", () => {
  const { centre, nodes } = placeAround(matches);
  assert.deepEqual(centre, { x: 0, y: 0, z: 0 });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  assert.ok(distance(byId.a) < distance(byId.c) && distance(byId.c) < distance(byId.b));
});

test("every match has a place of its own, within the picture's reach", () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ id: String(i), score: i / 12 }));
  const { nodes } = placeAround(many);
  const spots = new Set(nodes.map((n) => `${n.x.toFixed(0)},${n.y.toFixed(0)},${n.z.toFixed(0)}`));
  assert.equal(spots.size, 12);
  for (const n of nodes) assert.ok(distance(n) >= 220 - 1e-9 && distance(n) <= 440 + 1e-9);
});

test("it uses nothing from outside itself, so it runs inlined in the page", () => {
  const alone = new Function(`${placeAround}; return placeAround;`)();
  assert.deepEqual(alone(matches), placeAround(matches));
});
