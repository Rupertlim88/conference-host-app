// The graph page driven in a real browser, against a stand-in for the host app that answers its two requests.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";

import { chromium } from "@playwright/test";

import { graphPage } from "../page.mjs";

const why = (a, b) => ({ abstractSide: `Why ${b} matters to ${a}.`, talkSide: `Why ${a} matters to ${b}.` });
const match = (id, over = {}) => ({ id, title: `Talk ${id}`, text: `The abstract of ${id}.`, kind: "core", score: 0.8, shared: ["intent"], why: why("T1", id), ...over });
const askers = [
  { id: "T1", title: "Hail over Colorado" },
  { id: "T2", title: "Lake-effect snow" },
];
const conferences = [
  { id: "ams-2027", name: "AMS 2027 Annual Meeting" },
  { id: "aaas-2027", name: "AAAS: Science Advances" },
  { id: "asco-2027", name: "ASCO: papers in ASCO journals" },
];
const ASCO_PAPER = { id: "P9", title: "Circulating tumour DNA after surgery" };
const graphOf = (id) => ({
  abstract: { id, title: askers.find((a) => a.id === id).title, text: `The abstract of ${id}.` },
  talks: 12,
  matches:
    id === "T1"
      ? [match("T3", { score: 0.9, kind: "unexpected", shared: ["intent", "technique"] }), match("T4", { shared: ["technique"] })]
      : [match("T5")],
});

/** What the stand-in host answers: each request's answers in turn, the last repeated. */
let answers;
let seen;
let server;
let browser;
let page;
let base;

before(async () => {
  server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/graph") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(graphPage());
    }
    const request = url.pathname.replace("/api/trpc/", "");
    seen.push({ request, method: req.method, address: req.url, body });
    const queue = answers[request] ?? [];
    const next = queue.length > 1 ? queue.shift() : queue[0];
    const answer = typeof next === "function" ? next(url.searchParams.get("input") ?? body) : next;
    res.writeHead(answer?.httpStatus ?? 200, { "content-type": "application/json" });
    res.end(JSON.stringify(answer?.httpStatus ? { error: { message: "refused" } } : { result: { data: answer } }));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
});

after(async () => {
  await browser?.close();
  await new Promise((r) => server.close(r));
});

beforeEach(async () => {
  seen = [];
  answers = {
    "graph.view": [
      (input) => {
        const asked = JSON.parse(input);
        if (asked.conference === "aaas-2027") return { status: "empty", conferences };
        if (asked.conference === "asco-2027") {
          const graph = { abstract: { ...ASCO_PAPER, text: "Tumour DNA in blood." }, talks: 54, matches: [match("P8", { title: "Breast cancer ctDNA" })] };
          return { status: "ready", conferences, askers: [ASCO_PAPER], graph };
        }
        return { status: "ready", conferences, askers, graph: graphOf(asked.abstract ?? "T1") };
      },
    ],
  };
  page?.context().close();
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  page = await context.newPage();
  // Only the fonts come from elsewhere; the test keeps them out.
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  await page.clock.install();
});

const panel = () => page.locator("#panel");
const panelText = () => panel().textContent();
const until = async (check, what) => {
  for (let i = 0; i < 100; i++) {
    if (await check()) return;
    await page.waitForTimeout(30);
  }
  assert.fail(`never saw ${what}: ${await panelText()}`);
};

test("opens on the demo's fixed abstract with its matches, offers the test set's abstracts, and the address names it", async () => {
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("2 matches among 12 talks"), "the abstract's summary");
  assert.match(await panelText(), /The abstract[\s\S]*Hail over Colorado[\s\S]*The abstract of T1\.[\s\S]*Its matches[\s\S]*Talk T3[\s\S]*Talk T4/);
  assert.deepEqual(await page.locator("#asker option").allTextContents(), ["Hail over Colorado", "Lake-effect snow"]);
  assert.deepEqual(await page.locator("#conference option").allTextContents(), ["AMS 2027 Annual Meeting", "AAAS: Science Advances", "ASCO: papers in ASCO journals"]);
  assert.equal(await page.locator("#conference").inputValue(), "ams-2027");
  assert.equal(await page.locator("#subject").textContent(), "Hail over Colorado");
  assert.match(await page.locator("#counts").textContent(), /2 matches · 12 talks · 1 different field/);
  assert.equal(new URL(page.url()).search, "?abstract=T1");
  assert.deepEqual(await page.locator("#spoken-matches li").allTextContents(), ["Talk T3", "Talk T4"]);
  assert.deepEqual(seen.map((s) => [s.request, s.method]), [["graph.view", "GET"]]);
});

test("choosing a match opens why the two meet from each side, and going back shows the abstract", async () => {
  await page.goto(`${base}/graph`);
  await page.getByRole("button", { name: /Talk T4/ }).click();
  assert.match(await panelText(), /Same field · Same technique, different aim · score 80[\s\S]*Talk T4[\s\S]*Why these two meet[\s\S]*Why T4 matters to T1\.[\s\S]*Why T1 matters to T4\./);
  assert.match(await page.locator("#counts").textContent(), /viewing #2/);
  await page.getByRole("button", { name: "Back to the abstract" }).click();
  assert.match(await panelText(), /Its matches/);
});

test("choosing another abstract of the test set draws its matches, and the address follows", async () => {
  await page.goto(`${base}/graph?abstract=T1`);
  await until(async () => (await panelText()).includes("Hail over Colorado"), "the first abstract");
  await page.locator("#asker").selectOption("T2");
  await until(async () => (await panelText()).includes("Lake-effect snow"), "the second abstract");
  assert.match(await panelText(), /1 match among 12 talks/);
  assert.equal(new URL(page.url()).search, "?abstract=T2");
  assert.deepEqual(seen.at(-1), { request: "graph.view", method: "GET", address: `/api/trpc/graph.view?input=${encodeURIComponent('{"abstract":"T2"}')}`, body: "" });
});

test("a pasted paper of the meeting is sent with its conference in the request's body, waits while the API judges it, asks again 30 seconds later, then draws its matches", async () => {
  const found = { id: "T6", title: "Ozone after storms" };
  answers["graph.fromText"] = [
    { status: "judging", abstract: found },
    { status: "ready", graph: { abstract: { ...found, text: "Ozone rises after storms." }, talks: 12, matches: [match("T7", { why: why("T6", "T7") })] } },
  ];
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Its matches"), "the first graph");
  await page.getByRole("button", { name: "Paste an abstract" }).click();
  assert.equal(await page.getByRole("button", { name: "Paste an abstract" }).getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("#asker").isVisible(), false);
  assert.match(await panelText(), /one of AMS 2027 Annual Meeting's papers/);
  await page.getByLabel("Title (optional)", { exact: true }).fill("ozone after storms");
  await page.getByLabel("Abstract", { exact: true }).fill("Ozone\frises after storms.");
  await page.getByRole("button", { name: "Find matches" }).click();

  await until(async () => (await panelText()).includes("Asking the matching API"), "the wait");
  await page.clock.runFor(5_000);
  assert.match(await panelText(), /Ozone after storms[\s\S]*Waiting 0:0[45]/);
  assert.match(await page.locator("#counts").textContent(), /judging · 0:0[45]/);
  const sent = seen.filter((s) => s.request === "graph.fromText");
  assert.deepEqual(sent, [
    { request: "graph.fromText", method: "POST", address: "/api/trpc/graph.fromText", body: JSON.stringify({ conference: "ams-2027", title: "ozone after storms", text: "Ozone rises after storms." }) },
  ]);

  await page.clock.runFor(26_000);
  await until(async () => (await panelText()).includes("1 match among 12 talks"), "the pasted paper's graph");
  assert.equal(seen.filter((s) => s.request === "graph.fromText").length, 2);
  assert.match(await panelText(), /The abstract[\s\S]*Ozone after storms[\s\S]*Ozone rises after storms\./);
  await page.getByRole("button", { name: /Talk T7/ }).click();
  assert.match(await panelText(), /Why these two meet[\s\S]*Why T7 matters to T6\.[\s\S]*Why T6 matters to T7\./);
});

test("another conference offers only pasting, sends its own id with the text, and draws its paper's matches; the meeting's brings the test set back", async () => {
  answers["graph.fromText"] = [
    { status: "ready", graph: { abstract: { id: "P2", title: "Neanderthal woodworking", text: "Wooden tools." }, talks: 99, matches: [match("P3", { why: why("P2", "P3") })] } },
  ];
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Its matches"), "the first graph");
  await page.locator("#conference").selectOption("aaas-2027");
  await until(async () => (await panelText()).includes("Paste an abstract"), "the paste form");
  assert.equal(await page.getByRole("button", { name: "From the test set" }).isVisible(), false);
  assert.equal(await page.locator("#asker").isVisible(), false);
  assert.match(await panelText(), /Paste an abstract[\s\S]*one of AAAS: Science Advances's papers/);
  await page.getByLabel("Abstract", { exact: true }).fill("Wooden tools.");
  await page.getByRole("button", { name: "Find matches" }).click();
  await until(async () => (await panelText()).includes("1 match among 99 talks"), "the AAAS paper's graph");
  assert.match(await panelText(), /Neanderthal woodworking/);
  assert.deepEqual(seen.filter((s) => s.request === "graph.fromText").map((s) => JSON.parse(s.body)), [{ conference: "aaas-2027", text: "Wooden tools." }]);

  await page.locator("#conference").selectOption("ams-2027");
  await until(async () => (await panelText()).includes("Hail over Colorado"), "the test set's abstract");
  assert.equal(await page.getByRole("button", { name: "From the test set" }).isVisible(), true);
  assert.equal(await page.locator("#asker").isVisible(), true);
});

test("a conference with an abstract of its own opens straight on its graph, asked about with the conference's id", async () => {
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Its matches"), "the first graph");
  await page.locator("#conference").selectOption("asco-2027");
  await until(async () => (await panelText()).includes("1 match among 54 talks"), "ASCO's paper's graph");
  assert.match(await panelText(), /Circulating tumour DNA after surgery[\s\S]*Breast cancer ctDNA/);
  assert.deepEqual(seen.filter((s) => s.request === "graph.view").map((s) => JSON.parse(new URL(s.address, base).searchParams.get("input"))).at(-1), { conference: "asco-2027" });
  assert.equal(await page.locator("#asker").isVisible(), true);
  assert.equal(await page.getByRole("button", { name: "Paste an abstract" }).isVisible(), true);
});

test("a text that is none of the conference's papers is said to be so, and the text comes back to edit", async () => {
  answers["graph.fromText"] = [{ status: "unknown" }];
  await page.goto(`${base}/graph`);
  await page.getByRole("button", { name: "Paste an abstract" }).click();
  await page.getByLabel("Abstract", { exact: true }).fill("Storms.");
  await page.getByRole("button", { name: "Find matches" }).click();
  await until(async () => (await panelText()).includes("not one of"), "the unknown text");
  assert.match(await panelText(), /AMS 2027 Annual Meeting/);
  await page.getByRole("button", { name: "Edit the abstract" }).click();
  assert.equal(await page.getByLabel("Abstract", { exact: true }).inputValue(), "Storms.");
});

test("with only one conference to show, the conference list is hidden", async () => {
  answers["graph.view"] = [{ status: "ready", conferences: conferences.slice(0, 1), askers, graph: graphOf("T1") }];
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Its matches"), "the graph");
  assert.equal(await page.locator("#conference").isVisible(), false);
});

test("an abstract the API is still judging waits, then is drawn once judged", async () => {
  answers["graph.view"] = [{ status: "judging", askers, abstract: askers[0] }, { status: "ready", askers, graph: graphOf("T1") }];
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Asking the matching API"), "the wait");
  await page.clock.runFor(31_000);
  await until(async () => (await panelText()).includes("Its matches"), "the graph once judged");
});

test("a lapsed sign-in or an API that cannot answer is said in words, with a way to try again, and nothing is drawn", async () => {
  answers["graph.view"] = [{ httpStatus: 401 }];
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Your sign-in has lapsed"), "the lapsed sign-in");
  assert.equal(await page.locator("#counts").textContent(), "");

  answers["graph.view"] = [{ status: "unavailable", askers, abstract: askers[0] }, { status: "ready", askers, graph: graphOf("T1") }];
  await page.getByRole("button", { name: "Try again" }).click();
  await until(async () => (await panelText()).includes("could not answer"), "the API's failure");
  await page.getByRole("button", { name: "Try again" }).click();
  await until(async () => (await panelText()).includes("Its matches"), "the graph on trying again");
});

test("text from the host app is shown as text, never run as markup", async () => {
  const sneaky = "<img src=x onerror=\"document.body.dataset.hacked='yes'\">";
  answers["graph.view"] = [{ status: "ready", askers, graph: { ...graphOf("T1"), matches: [match("T3", { title: sneaky })] } }];
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes(sneaky), "the title as text");
  assert.equal(await page.locator("#panel img").count(), 0);
  assert.equal(await page.evaluate(() => document.body.dataset.hacked ?? "no"), "no");
});

test("only the host app that serves the page is asked, and nothing else but the fonts", async () => {
  const hosts = new Set();
  page.on("request", (request) => hosts.add(new URL(request.url()).host));
  await page.goto(`${base}/graph`);
  await until(async () => (await panelText()).includes("Its matches"), "the graph");
  for (const host of hosts) assert.ok(host === new URL(base).host || /fonts\.(googleapis|gstatic)\.com/.test(host), host);
});
