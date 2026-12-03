// The graph is one page, which loads nothing from elsewhere but its fonts, and asks only the host app that serves it.

import { askHost, isAnswer, untilJudged } from "./ask.mjs";
import { abstractInAddress, cleanText, start } from "./choose.mjs";
import { placeAround } from "./layout.mjs";
import { clock, frame, pick, project, sharing, summaryOf, viewer } from "./viewer.mjs";

/** The functions the page runs in the browser, each inlined as written. */
const INLINE = [placeAround, project, pick, sharing, summaryOf, clock, frame, viewer, isAnswer, askHost, untilJudged, abstractInAddress, cleanText, start];

/** The page: a header with the control that chooses what the graph shows, the 3D scene with no words on the picture,
 *  and a side panel for whatever is chosen. It holds no data: once open, it asks the host app that serves it. */
export function graphPage() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matches graph</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>
:root { --bg: #0d1117; --panel: #151b24; --border: #263040; --text: #e3e8ef; --muted: #8b97a8; --accent: #7cc4ff; --same: #7cc4ff; --different: #ffb347; --star: #fff3b0; }
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; background: var(--bg); color: var(--text); font: 14px/1.5 "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif; }
body { display: flex; flex-direction: column; }
.mono, #counts, .partner-score, .eyebrow, .route-label, .waiting { font-family: "IBM Plex Mono", ui-monospace, "SF Mono", Menlo, monospace; font-variant-numeric: tabular-nums; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 16px; background: var(--panel); border-bottom: 1px solid var(--border); }
header h1 { margin: 0; font-size: 15px; font-weight: 600; }
.badge { padding: 2px 8px; border: 1px solid var(--border); border-radius: 999px; font-size: 12px; color: var(--muted); }
.modes { display: inline-flex; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
.modes button { border: 0; border-radius: 0; padding: 4px 10px; font-size: 12px; color: var(--muted); }
.modes button + button { border-left: 1px solid var(--border); }
.modes button[aria-pressed="true"] { background: rgba(124, 196, 255, 0.14); color: var(--text); }
select { max-width: 260px; padding: 4px 8px; font: inherit; font-size: 12px; color: var(--text); background: var(--bg); border: 1px solid var(--border); border-radius: 6px; }
select[hidden] { display: none; }
.subject { flex: 1 1 200px; margin: 0; color: var(--muted); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12px; color: var(--muted); }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.legend i { display: inline-block; }
.legend .dot { width: 9px; height: 9px; border-radius: 50%; }
.legend .line { width: 18px; border-top: 2px solid var(--muted); }
.legend .dashed { border-top-style: dashed; } .legend .thick { border-top-width: 4px; } .legend .thin { border-top-width: 1px; }
.legend .plain-link, body[data-links="plain"] .legend .shared-link { display: none; }
body[data-links="plain"] .legend .plain-link { display: inline-flex; }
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
.methods { margin: 0; padding-left: 18px; }
.waiting { font-size: 20px; color: var(--star); }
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
.paste { display: grid; gap: 12px; }
.field { display: grid; gap: 4px; font-size: 12px; color: var(--muted); }
.field input, .field textarea { width: 100%; padding: 8px; font: inherit; font-size: 13px; color: var(--text); background: var(--bg); border: 1px solid var(--border); border-radius: 6px; resize: vertical; }
.send { padding: 8px 12px; font-weight: 600; color: var(--bg); background: var(--accent); border-color: var(--accent); }
@media (max-width: 699px) { main { flex-direction: column; } #scene { flex: none; height: 58vh; } #panel { width: auto; border-left: 0; border-top: 1px solid var(--border); flex: 1; } }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
</head>
<body>
<header>
<h1>Matches graph</h1>
<span class="badge">Public data only</span>
<div class="modes" role="group" aria-label="What the graph shows"><button type="button" id="mode-test-set" aria-pressed="true">From the test set</button><button type="button" id="mode-paste" aria-pressed="false">Paste an abstract</button></div>
<select id="asker" aria-label="Abstract of the test set"></select>
<p class="subject" id="subject"></p>
<div class="legend"><span><i class="dot star"></i>The abstract</span><span><i class="dot core"></i>Same field</span><span><i class="dot unexpected"></i>Different field</span><span class="shared-link"><i class="line"></i>Same aim</span><span class="shared-link"><i class="line dashed"></i>Same technique</span><span class="shared-link"><i class="line thick"></i>Both</span><span class="plain-link"><i class="line thin"></i>Match</span></div>
</header>
<main>
<div id="scene"><canvas id="graph" aria-label="The abstract and its matches, in 3D"></canvas><div id="counts" aria-hidden="true"></div></div>
<aside id="panel" aria-live="polite"></aside>
</main>
<div class="sr-only" aria-live="polite"><p id="spoken"></p><ol id="spoken-matches"></ol></div>
<script>
${INLINE.join("\n")}
start(viewer());
</script>
</body>
</html>
`;
}
