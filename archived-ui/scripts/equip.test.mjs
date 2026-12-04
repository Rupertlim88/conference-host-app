import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { equip, equipped, turboArgs, uiIds } from "./equip.mjs";

/** A repository with the given UI folders, each with its package manifest, and the given UI equipped. */
function repo(uis, current) {
  const root = mkdtempSync(join(tmpdir(), "equip-"));
  for (const ui of uis) {
    mkdirSync(join(root, "ui/apps", ui), { recursive: true });
    writeFileSync(join(root, "ui/apps", ui, "package.json"), JSON.stringify({ name: ui }));
  }
  if (current) writeFileSync(join(root, "ui/equipped"), `${current}\n`);
  return root;
}

test("the UIs are the folders in the UI folder that hold a package manifest, in order", () => {
  const root = repo(["asco", "ams", "aaas"]);
  mkdirSync(join(root, "ui/apps/notes"));
  assert.deepEqual(uiIds(root), ["aaas", "ams", "asco"]);
});

test("the equipped UI is the one the setting names", () => {
  assert.equal(equipped(repo(["ams", "asco"], "asco")), "asco");
});

test("with no setting, AMS is equipped", () => {
  assert.equal(equipped(repo(["ams"])), "ams");
});

test("a setting that names no UI is refused, naming the UIs there are", () => {
  assert.throws(() => equipped(repo(["ams"], "gone")), /"gone" is not a UI; the UIs are: ams/);
});

test("equipping a UI writes the setting, so the next read finds it", () => {
  const root = repo(["ams", "asco"], "ams");
  equip(root, "asco");
  assert.equal(readFileSync(join(root, "ui/equipped"), "utf8"), "asco\n");
  assert.equal(equipped(root), "asco");
});

test("equipping a UI that does not exist is refused and changes nothing", () => {
  const root = repo(["ams", "asco"], "ams");
  assert.throws(() => equip(root, "aaas"), /"aaas" is not a UI; the UIs are: ams, asco/);
  assert.equal(equipped(root), "ams");
});

test("a task runs through Turborepo for the equipped UI only", () => {
  assert.deepEqual(turboArgs(repo(["ams", "asco"], "asco"), "dev"), ["run", "dev", "--filter=./ui/apps/asco"]);
});
