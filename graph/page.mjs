// The graph is one page that opens anywhere, with nothing from outside.

import { placeAround, SIZE } from "./layout.mjs";

const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** Room beside the picture for the labels, in the picture's units. */
const ROOM = 340;

const short = (title, length = 24) => (title.length > length ? `${title.slice(0, length - 1).trimEnd()}…` : title);

/** What the two talks share, as a class and in words. */
function sharing(shared) {
  if (shared.includes("intention") && shared.includes("technique")) return { side: "both", words: "Same aim and same technique" };
  return shared[0] === "intention" ? { side: "intention", words: "Same aim, different technique" } : { side: "technique", words: "Same technique, different aim" };
}

const FIELD = { core: "Same field", unexpected: "Different field" };

/** How many matches the abstract has among how many talks. */
export function summaryOf(graph) {
  const n = graph.matches.length;
  if (n === 0) return `No matches among ${graph.talks} talks`;
  return `${n} ${n === 1 ? "match" : "matches"} among ${graph.talks} talks`;
}

/** The abstract in the middle, a dot and a line for each match, coloured by field and drawn by what they share; each
 *  dot leads to the match's details below: its title, field, what it shares, its score and both descriptions. */
export function pageOf(graph) {
  const { centre, nodes } = placeAround(graph.matches);
  const at = Object.fromEntries(nodes.map((node) => [node.id, node]));
  const name = graph.abstract.title ?? `Abstract ${graph.abstract.id}`;
  const ys = [centre.y, ...nodes.map((node) => node.y)];
  const top = Math.min(...ys) - 80;
  const height = Math.max(...ys) + 110 - top;

  const lines = graph.matches.map((match) => {
    const node = at[match.id];
    return `<line class="link ${match.kind} ${sharing(match.shared).side}" x1="${centre.x}" y1="${centre.y}" x2="${node.x.toFixed(1)}" y2="${node.y.toFixed(1)}"/>`;
  });
  const dots = graph.matches.map((match, i) => {
    const node = at[match.id];
    const anchor = Math.cos(node.angle) > 0.2 ? "start" : Math.cos(node.angle) < -0.2 ? "end" : "middle";
    const dx = anchor === "start" ? 34 : anchor === "end" ? -34 : 0;
    const dy = anchor === "middle" ? (Math.sin(node.angle) < 0 ? -34 : 50) : 8;
    return `<a href="#m-${escape(match.id)}"><circle class="match-dot ${match.kind}" cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="24"/><text class="dot-number" x="${node.x.toFixed(1)}" y="${(node.y + 9).toFixed(1)}" text-anchor="middle">${i + 1}</text><text x="${(node.x + dx).toFixed(1)}" y="${(node.y + dy).toFixed(1)}" text-anchor="${anchor}">${escape(short(match.title))}</text></a>`;
  });
  const items = graph.matches.map((match) => {
    const share = sharing(match.shared);
    return `<li id="m-${escape(match.id)}" class="${match.kind}"><h3>${escape(match.title)}</h3><p class="tags">${FIELD[match.kind]} · ${share.words} · score ${Math.round(match.score * 100)}%</p><p><b>From the abstract's side:</b> ${escape(match.mainSide)}</p><p><b>From this talk's side:</b> ${escape(match.otherSide)}</p></li>`;
  });

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matches: ${escape(short(name, 60))}</title>
<style>
body { margin: 0 auto; max-width: 860px; padding: 16px; font: 16px/1.45 system-ui, sans-serif; color: #1c2430; background: #fff; }
h1 { font-size: 1.25rem; color: #1f3b70; margin: 0 0 4px; }
.summary { color: #586474; margin: 0 0 12px; }
svg { width: 100%; height: auto; display: block; }
.link { stroke-width: 4; }
.link.core { stroke: #1f3b70; } .link.unexpected { stroke: #c9a227; }
.link.technique { stroke-dasharray: 14 10; } .link.both { stroke-width: 9; }
.match-dot.core { fill: #1f3b70; } .match-dot.unexpected { fill: #c9a227; }
.centre-dot { fill: #0f1d38; }
svg text { font-size: 30px; fill: #1c2430; }
svg .dot-number { font-size: 26px; font-weight: 700; fill: #fff; }
svg .centre-label { font-size: 28px; font-weight: 700; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 0.9rem; color: #586474; margin: 8px 0 20px; }
.legend span::before { content: ""; display: inline-block; width: 22px; height: 0; margin-right: 6px; vertical-align: middle; border-top: 4px solid #8a94a3; }
.legend .dash::before { border-top-style: dashed; } .legend .thick::before { border-top-width: 8px; }
.legend .navy::before, .legend .gold::before { width: 14px; height: 14px; border: 0; border-radius: 50%; background: #1f3b70; }
.legend .gold::before { background: #c9a227; }
ol { padding-left: 1.2rem; } li { margin: 0 0 14px; padding: 10px 12px; border-left: 5px solid #1f3b70; background: #f6f8fb; }
li.unexpected { border-left-color: #c9a227; } li:target { outline: 3px solid #c9a227; }
li h3 { margin: 0 0 4px; font-size: 1rem; } .tags { margin: 0 0 6px; font-size: 0.85rem; color: #586474; } li p { margin: 4px 0; }
</style>
</head>
<body>
<h1>${escape(name)}</h1>
<p class="summary">${summaryOf(graph)}, as the matching API found them.</p>
<svg viewBox="${-ROOM} ${top.toFixed(0)} ${SIZE + 2 * ROOM} ${height.toFixed(0)}" role="img" aria-label="${escape(name)} and its matches">
${lines.join("\n")}
<circle class="centre-dot" cx="${centre.x}" cy="${centre.y}" r="34"/>
<text class="centre-label" x="${centre.x}" y="${centre.y + 74}" text-anchor="middle">${escape(short(name, 34))}</text>
${dots.join("\n")}
</svg>
<p class="legend"><span class="navy">Same field</span><span class="gold">Different field</span><span class="dash">Same technique</span><span>Same aim</span><span class="thick">Same aim and technique</span></p>
<ol>
${items.join("\n")}
</ol>
</body>
</html>
`;
}
