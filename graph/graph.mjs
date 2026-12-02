// One command turns a report into the graph page.

import { readFileSync, writeFileSync } from "node:fs";

import { abstractsOf } from "./abstracts.mjs";
import { pageOf, summaryOf } from "./page.mjs";
import { matchesOf } from "./report.mjs";

const USAGE =
  "usage: node graph/graph.mjs <report.json | https://host> [--abstract <id>] [--abstracts <folder>] --out <page.html>";

/** The value after a flag, or undefined. */
const valueOf = (args, flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);

/** A saved report from a file, or the host's report on one abstract, asked for with the tester's token. */
async function readReport(source, abstract) {
  if (!source.startsWith("https://")) return JSON.parse(readFileSync(source, "utf8"));
  if (!abstract) throw new Error(`Asking a host needs --abstract. ${USAGE}`);
  const url = `${source.replace(/\/$/, "")}/api/recommendations?abstract=${encodeURIComponent(abstract)}`;
  const token = process.env.TESTER_TOKEN;
  const res = await fetch(url, { headers: token ? { authorization: `Bearer ${token}` } : {} });
  if (res.status === 202) throw new Error("The matching API is still judging this abstract; ask again shortly.");
  if (!res.ok) throw new Error(`The host answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

const args = process.argv.slice(2);
const out = valueOf(args, "--out");
const FLAGS = ["--out", "--abstract", "--abstracts"];
const source = args.find((arg, i) => !arg.startsWith("--") && !FLAGS.includes(args[i - 1]));
if (!source || !out) {
  console.error(USAGE);
  process.exit(2);
}
try {
  const graph = matchesOf(await readReport(source, valueOf(args, "--abstract")));
  const folder = valueOf(args, "--abstracts");
  const ids = [graph.abstract.id, ...graph.matches.map((match) => match.id)];
  writeFileSync(out, pageOf(graph, folder ? abstractsOf(folder, ids) : {}));
  console.log(`wrote ${out}: ${summaryOf(graph)}`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
