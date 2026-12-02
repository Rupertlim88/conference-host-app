import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { abstractsOf } from "../abstracts.mjs";

const folder = () => {
  const dir = mkdtempSync(join(tmpdir(), "abstracts-"));
  writeFileSync(join(dir, "100.json"), JSON.stringify({ id: "100", title: "Tree rings", abstract: "Rings grow once a year.", type: "Oral" }));
  writeFileSync(join(dir, "101.json"), JSON.stringify({ id: "101", title: "Lake mud", abstract: "" }));
  return dir;
};

test("each talk's title and abstract come from its own file in the folder", () => {
  const found = abstractsOf(folder(), ["100", "101", "999"]);
  assert.deepEqual(found, { 100: { title: "Tree rings", text: "Rings grow once a year." }, 101: { title: "Lake mud", text: null } });
});

test("a file that is not a talk's text is refused, naming it", () => {
  const dir = folder();
  writeFileSync(join(dir, "102.json"), "not json");
  assert.throws(() => abstractsOf(dir, ["102"]), /102\.json/);
});

test("an id that is not a plain talk id is never read as a path", () => {
  assert.deepEqual(abstractsOf(folder(), ["../100", "100/x"]), {});
});
