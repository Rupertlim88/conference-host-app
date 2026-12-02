import assert from "node:assert/strict";
import { test } from "node:test";

import { SIZE, placeAround } from "../layout.mjs";

const matches = [
  { id: "a", score: 0.9 },
  { id: "b", score: 0.5 },
  { id: "c", score: 0.7 },
];

test("the abstract sits in the middle, and each match around it, the best nearest", () => {
  const { centre, nodes } = placeAround(matches);
  assert.deepEqual(centre, { x: SIZE / 2, y: SIZE / 2 });
  const distance = (n) => Math.hypot(n.x - centre.x, n.y - centre.y);
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  assert.ok(distance(byId.a) < distance(byId.c) && distance(byId.c) < distance(byId.b));
});

test("every match has a place of its own, inside the picture", () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ id: String(i), score: i / 12 }));
  const { nodes } = placeAround(many);
  const spots = new Set(nodes.map((n) => `${Math.round(n.x)},${Math.round(n.y)}`));
  assert.equal(spots.size, 12);
  for (const n of nodes) assert.ok(n.x > 0 && n.x < SIZE && n.y > 0 && n.y < SIZE);
});
