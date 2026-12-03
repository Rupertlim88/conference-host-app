// The graph is one page that opens anywhere, with nothing from outside but its fonts.

import { FARTHEST, NEAREST, placeAround } from "./layout.mjs";
import { frame, pick, project, run, sharing } from "./viewer.mjs";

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
    talks: graph.talks,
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>
:root { --bg: #0d1117; --panel: #151b24; --border: #263040; --text: #e3e8ef; --muted: #8b97a8; --accent: #7cc4ff; --same: #7cc4ff; --different: #ffb347; --star: #fff3b0; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; background: var(--bg); color: var(--text); font: 14px/1.5 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif; }
body { display: flex; flex-direction: column; }
.mono, #counts, .partner-score, .eyebrow, .route-label { font-family: "IBM Plex Mono", ui-monospace, "SF Mono", Menlo, monospace; font-variant-numeric: tabular-nums; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 16px; background: var(--panel); border-bottom: 1px solid var(--border); }
header h1 { margin: 0; font-size: 15px; font-weight: 600; }
.badge { padding: 2px 8px; border: 1px solid var(--border); border-radius: 999px; font-size: 12px; color: var(--muted); }
.subject { flex: 1 1 240px; margin: 0; color: var(--muted); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12px; color: var(--muted); }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.legend i { display: inline-block; }
.legend .dot { width: 9px; height: 9px; border-radius: 50%; }
.legend .line { width: 18px; border-top: 2px solid var(--muted); }
.legend .dashed { border-top-style: dashed; } .legend .thick { border-top-width: 4px; }
main { flex: 1; display: flex; min-height: 0; }
#scene { position: relative; flex: 1; min-width: 0; }
#graph { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: grab; }
#counts { position: absolute; left: 12px; bottom: 10px; font-size: 12px; color: var(--muted); pointer-events: none; }
#panel { width: 300px; flex: none; overflow-y: auto; padding: 16px; background: var(--panel); border-left: 1px solid var(--border); }
#panel h2 { margin: 4px 0 8px; font-size: 15px; font-weight: 600; line-height: 1.4; }
#panel h3 { margin: 18px 0 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--accent); }
#panel p { margin: 0 0 8px; }
.eyebrow { font-size: 11px; color: var(--muted); }
.muted { color: var(--muted); }
.abstract { white-space: pre-line; color: var(--text); }
.route-label { margin-top: 10px !important; font-size: 11px; color: var(--muted); }
.route { padding-left: 10px; border-left: 2px solid var(--border); color: var(--text); }
button { font: inherit; color: var(--text); background: transparent; border: 1px solid var(--border); border-radius: 6px; cursor: pointer; }
button:hover { border-color: var(--accent); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.back { margin-top: 12px; padding: 4px 10px; font-size: 12px; }
.partners { display: grid; gap: 6px; }
.partner { display: grid; grid-template-columns: 10px 1fr auto; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; text-align: left; }
.partner .dot { width: 9px; height: 9px; border-radius: 50%; }
.partner-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; }
.partner-score { font-size: 12px; color: var(--muted); }
.dot.core { background: var(--same); } .dot.unexpected { background: var(--different); } .dot.star { background: var(--star); }
@media (max-width: 699px) { main { flex-direction: column; } #scene { flex: none; height: 58vh; } #panel { width: auto; border-left: 0; border-top: 1px solid var(--border); flex: 1; } }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
</head>
<body>
<header>
<h1>Matches graph</h1>
<span class="badge">Public data only</span>
<p class="subject">${escape(name)}</p>
<div class="legend"><span><i class="dot star"></i>The abstract</span><span><i class="dot core"></i>Same field</span><span><i class="dot unexpected"></i>Different field</span><span><i class="line"></i>Same aim</span><span><i class="line dashed"></i>Same technique</span><span><i class="line thick"></i>Both</span></div>
</header>
<main>
<div id="scene"><canvas id="graph" aria-label="${escape(name)} and its matches, in 3D"></canvas><div id="counts" aria-hidden="true"></div></div>
<aside id="panel" aria-live="polite"></aside>
</main>
<div class="sr-only"><p>${escape(name)}: ${summaryOf(graph)}.</p><ol>${items}</ol></div>
<script type="application/json" id="graph-data">${json}</script>
<script>
${project}
${pick}
${sharing}
${frame}
${run}
run(JSON.parse(document.getElementById("graph-data").textContent));
</script>
</body>
</html>
`;
}
