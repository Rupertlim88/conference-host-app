import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { report } from "./fixture.mjs";

const command = join(import.meta.dirname, "../graph.mjs");
const run = (...args) => spawnSync(process.execPath, [command, ...args], { encoding: "utf8" });

test("one command turns a saved report into the graph page", () => {
  const dir = mkdtempSync(join(tmpdir(), "graph-"));
  writeFileSync(join(dir, "report.json"), JSON.stringify(report));
  const result = run(join(dir, "report.json"), "--out", join(dir, "graph.html"));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /2 matches among 4 talks/);
  assert.match(readFileSync(join(dir, "graph.html"), "utf8"), /class="match-dot/);
});

test("the command says how to use it, and refuses a report it cannot read", () => {
  assert.notEqual(run().status, 0);
  assert.match(run().stderr, /usage/);
  const dir = mkdtempSync(join(tmpdir(), "graph-"));
  writeFileSync(join(dir, "bad.json"), "{}");
  const bad = run(join(dir, "bad.json"), "--out", join(dir, "graph.html"));
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /not a report/);
});
