// The graph is one page that opens anywhere, with nothing from outside.

import { FARTHEST, NEAREST, placeAround } from "./layout.mjs";
import { pick, project, run, sharing } from "./viewer.mjs";

const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** How many matches the abstract has among how many talks. */
export function summaryOf(graph) {
  const n = graph.matches.length;
  if (n === 0) return `No matches among ${graph.talks} talks`;
  return `${n} ${n === 1 ? "match" : "matches"} among ${graph.talks} talks`;
}

/** The talks as spheres and the matches as lines, in 3D, with no words on the picture; each talk carries its title,
 *  its abstract when the folder of published text has it, and what the matching API said, for the panel a tap
 *  opens. Screen readers get the matches as a list that is not shown. */
export function pageOf(graph, abstracts) {
  const { nodes } = placeAround(graph.matches);
  const at = Object.fromEntries(nodes.map((node) => [node.id, node]));
  const own = (id) => abstracts[id] ?? { title: null, text: null };
  const data = {
    summary: summaryOf(graph),
    rings: [NEAREST, FARTHEST],
    abstract: { id: graph.abstract.id, title: own(graph.abstract.id).title ?? graph.abstract.title, text: own(graph.abstract.id).text },
    matches: graph.matches.map((match) => ({ ...match, text: own(match.id).text, x: at[match.id].x, y: at[match.id].y, z: at[match.id].z })),
  };
  const name = data.abstract.title ?? `Abstract ${data.abstract.id}`;
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  const items = graph.matches.map((match) => `<li>${escape(match.title)}</li>`).join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matches: ${escape(name)}</title>
<style>
html, body { margin: 0; height: 100%; overflow: hidden; background: radial-gradient(ellipse at 50% 42%, #ffffff 0%, #f4f6fa 55%, #e9edf4 100%); font: 16px/1.55 "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; color: #1c2430; }
#graph { position: fixed; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: grab; }
#panel { position: fixed; right: 16px; top: 16px; bottom: 16px; width: min(420px, calc(100% - 32px)); overflow-y: auto; padding: 22px 24px; background: #ffffff; border: 1px solid #e3e8f0; border-radius: 14px; box-shadow: 0 18px 50px rgba(15, 29, 56, 0.14); box-sizing: border-box; }
#panel button { float: right; margin: -6px -6px 0 8px; width: 36px; height: 36px; border: 0; border-radius: 50%; background: #f1f4f9; font-size: 22px; line-height: 1; cursor: pointer; color: #586474; }
#panel .eyebrow { margin: 0 0 6px; font-size: 0.78rem; letter-spacing: 0.04em; text-transform: uppercase; color: #8a6d12; }
#panel h2 { margin: 0 0 10px; font-size: 1.15rem; line-height: 1.35; color: #0f1d38; }
#panel h3 { margin: 22px 0 6px; font-size: 0.82rem; letter-spacing: 0.04em; text-transform: uppercase; color: #8a6d12; }
#panel .tags { margin: 0 0 12px; font-size: 0.9rem; color: #586474; }
#panel .abstract { margin: 0; white-space: pre-line; color: #2a3442; }
#panel .reason { margin: 8px 0 0; padding-left: 12px; border-left: 3px solid #e8d9a6; color: #3a4554; font-size: 0.95rem; }
@media (max-width: 640px) { #panel { left: 0; right: 0; top: auto; bottom: 0; width: 100%; max-height: 62%; border-radius: 18px 18px 0 0; border-width: 1px 0 0; } }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
</head>
<body>
<canvas id="graph" aria-label="${escape(name)} and its matches, in 3D"></canvas>
<aside id="panel" hidden></aside>
<div class="sr-only"><p>${escape(name)}: ${summaryOf(graph)}.</p><ol>${items}</ol></div>
<script type="application/json" id="graph-data">${json}</script>
<script>
${project}
${pick}
${sharing}
${run}
run(JSON.parse(document.getElementById("graph-data").textContent));
</script>
</body>
</html>
`;
}
