// The graph's own sign-in page, read as HTML and driven in a real browser against a stand-in for the host app's sign-in.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";

import { chromium } from "@playwright/test";

import { signInPage, startSignIn } from "../sign-in.mjs";

const html = signInPage();
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

test("shows the graph's title and public-data badge, says any Google account may sign in, and offers Google sign-in", () => {
  assert.match(html, /<header[\s\S]*Matches graph[\s\S]*Public data only[\s\S]*<\/header>/);
  assert.match(html, /<title>Matches graph<\/title>/);
  assert.match(html, /Anyone with a Google account may sign in\./);
  assert.match(html, /<button type="button" id="sign-in">Sign in with Google<\/button>/);
});

test("loads nothing from elsewhere but its fonts, carries its script inline, and sets text only as text", () => {
  const outside = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map((m) => new URL(m[1]).host);
  for (const host of outside) assert.ok(["fonts.googleapis.com", "fonts.gstatic.com"].includes(host), host);
  assert.doesNotMatch(html, /<script src=|@import|innerHTML/);
  assert.match(script, /function startSignIn\(/);
  assert.doesNotThrow(() => new Function(script));
});

test("the page the AMS UI serves is this page as built", async () => {
  const { signInPageHtml } = await import("../page.built.mjs");
  assert.equal(signInPageHtml, html, "the built page is out of date: run npm run graph-page");
});

test("starting sign-in asks the host app's sign-in for Google, coming back to the graph, and gives where to go", async () => {
  const seen = [];
  const fetcher = async (url, init) => {
    seen.push({ url, method: init.method, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ url: "https://accounts.google.com/o/oauth2/auth?x=1", redirect: true }), { status: 200 });
  };
  assert.equal(await startSignIn(fetcher), "https://accounts.google.com/o/oauth2/auth?x=1");
  assert.deepEqual(seen, [
    { url: "/api/auth/sign-in/social", method: "POST", body: { provider: "google", callbackURL: "/graph", errorCallbackURL: "/graph?error=1" } },
  ]);
});

test("a sign-in that cannot start gives nothing to go to", async () => {
  assert.equal(await startSignIn(async () => new Response("{}", { status: 404 })), null);
  assert.equal(await startSignIn(async () => new Response("{}", { status: 200 })), null);
  assert.equal(await startSignIn(async () => { throw new Error("offline"); }), null);
});

let server;
let browser;
let page;
let base;
let answer;
let posted;

before(async () => {
  server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/graph") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(html);
    }
    if (url.pathname === "/google") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end("<title>Google</title>");
    }
    posted.push(body);
    res.writeHead(answer.status, { "content-type": "application/json" });
    res.end(JSON.stringify(answer.body));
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
  posted = [];
  answer = { status: 200, body: { url: `${base}/google`, redirect: true } };
  page?.context().close();
  page = await (await browser.newContext()).newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
});

test("in the browser, the button starts Google sign-in and goes where the host app says", async () => {
  await page.goto(`${base}/graph`);
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await page.waitForURL(`${base}/google`);
  assert.deepEqual(posted.map((b) => JSON.parse(b)), [{ provider: "google", callbackURL: "/graph", errorCallbackURL: "/graph?error=1" }]);
});

test("in the browser, a sign-in that did not finish, or one that cannot start, is said in words", async () => {
  await page.goto(`${base}/graph?error=1`);
  assert.match(await page.locator("main").innerText(), /That sign-in did not finish/);
  answer = { status: 404, body: { message: "Provider not found" } };
  await page.goto(`${base}/graph`);
  assert.doesNotMatch(await page.locator("main").innerText(), /did not finish/);
  await page.getByRole("button", { name: "Sign in with Google" }).click();
  await page.getByText("Sign-in could not start").waitFor();
});
