// Crawls a demo UI from its home page and fails if any page a visitor can reach is broken: an error status, an error
// thrown in the page, a page with nothing in its main area, a link that leads nowhere, or a button that does nothing.
// It proves the UI rule that every page of a demo UI is wired.
//
//     npx tsx .claude/skills/verify-host-app/scripts/crawl.mts <ui> [--port 3101] [--no-build] [--shots] [--max 400]
//
// It builds the UI (unless --no-build), starts it on the port, visits every same-site link breadth first, clicks each
// button once on the first page of each kind of page, and writes .verify/crawl/<ui>.json (and, with --shots, one
// screenshot per kind of page in .verify/crawl/<ui>/). It stops the server it started, and exits 1 on any failure.
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { chromium, type Page } from "playwright";

const root = join(import.meta.dirname, "../../../..");
const args = process.argv.slice(2);
const ui = args[0];
const option = (name: string, fallback: string) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1]! : fallback;
};
const port = Number(option("--port", "3101"));
const maxPages = Number(option("--max", "400"));
const build = !args.includes("--no-build");
const shots = args.includes("--shots");

if (!ui || !/^[a-z0-9-]+$/.test(ui) || !existsSync(join(root, "ui/apps", ui, "package.json"))) {
  console.error("usage: crawl.mts <ui> [--port N] [--no-build] [--shots] [--max N] — <ui> must be a folder in ui/apps");
  process.exit(2);
}
const dir = join(root, "ui/apps", ui);
const base = `http://127.0.0.1:${port}`;
const CHROMIUM = "/opt/pw-browsers/chromium";

/** A kind of page: its path with every id-like part replaced, so /session/123 and /session/456 are one kind. */
const kindOf = (path: string) =>
  path
    .split("?")[0]!
    .split("/")
    .map((part) => (/\d/.test(part) || part.length > 24 ? ":id" : part))
    .join("/") || "/";

interface PageResult {
  path: string;
  status: number;
  errors: string[];
  mainText: number;
  deadLinks: string[];
  inertButtons: string[];
}

async function waitForServer(server: ChildProcess) {
  for (let i = 0; i < 120; i++) {
    if (server.exitCode !== null) throw new Error(`the server stopped with code ${server.exitCode}`);
    try {
      const res = await fetch(base);
      if (res.status < 500) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("the server did not answer within two minutes");
}

/** What a button changes: the address or the page's text. A button that changes neither does nothing. */
async function buttonDoesSomething(page: Page, path: string, index: number): Promise<boolean> {
  await page.goto(base + path, { waitUntil: "networkidle" });
  const before = { url: page.url(), text: await page.locator("body").innerText() };
  const button = page.locator("button:visible").nth(index);
  await button.click({ timeout: 3000 }).catch(() => undefined);
  await page.waitForTimeout(400);
  const after = { url: page.url(), text: await page.locator("body").innerText().catch(() => before.text) };
  return after.url !== before.url || after.text !== before.text;
}

async function crawl(): Promise<{ pages: PageResult[]; kinds: string[] }> {
  // The repository pins its own Playwright; the machine's pre-installed Chromium is used when it is there.
  const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {});
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  const queue = ["/"];
  const seen = new Set(queue);
  const kinds = new Set<string>();
  const pages: PageResult[] = [];
  if (shots) mkdirSync(join(root, ".verify/crawl", ui), { recursive: true });

  while (queue.length > 0 && pages.length < maxPages) {
    const path = queue.shift()!;
    errors.length = 0;
    const response = await page.goto(base + path, { waitUntil: "networkidle" }).catch(() => null);
    const status = response?.status() ?? 0;
    const mainText = await page
      .locator("main")
      .first()
      .innerText({ timeout: 2000 })
      .then((t) => t.trim().length)
      .catch(() => 0);
    const links = await page.$$eval("a", (anchors) => anchors.map((a) => a.getAttribute("href") ?? ""));
    const deadLinks = links.filter((href) => href === "" || href === "#" || href.startsWith("javascript:"));
    for (const href of links) {
      if (!href.startsWith("/") || href.startsWith("//")) continue;
      const next = href.split("#")[0]!;
      if (next && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }

    const kind = kindOf(path);
    const inertButtons: string[] = [];
    if (!kinds.has(kind)) {
      kinds.add(kind);
      if (shots) await page.screenshot({ path: join(root, ".verify/crawl", ui, `${kind.replace(/[^a-z0-9]+/gi, "_") || "home"}.png`), fullPage: true });
      const names = await page.locator("button:visible").evaluateAll((buttons) => buttons.map((b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").trim()));
      const probe = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      for (let i = 0; i < Math.min(names.length, 12); i++) {
        if (!(await buttonDoesSomething(probe, path, i))) inertButtons.push(names[i] || `button ${i + 1}`);
      }
      await probe.close();
    }
    pages.push({ path, status, errors: [...errors], mainText, deadLinks, inertButtons });
  }
  await browser.close();
  return { pages, kinds: [...kinds].sort() };
}

if (build) {
  const built = spawnSync("npx", ["next", "build"], { cwd: dir, stdio: "inherit" });
  if (built.status !== 0) process.exit(1);
}
const server = spawn("npx", ["next", "start", "--port", String(port)], { cwd: dir, stdio: "ignore", detached: true });
let failed = true;
try {
  await waitForServer(server);
  const { pages, kinds } = await crawl();
  const broken = pages.filter(
    (p) => p.status >= 400 || p.status === 0 || p.errors.length > 0 || p.mainText < 20 || p.deadLinks.length > 0 || p.inertButtons.length > 0,
  );
  mkdirSync(join(root, ".verify/crawl"), { recursive: true });
  writeFileSync(join(root, ".verify/crawl", `${ui}.json`), JSON.stringify({ ui, pages, kinds, broken }, null, 2));
  console.log(`${ui}: ${pages.length} pages, ${kinds.length} kinds of page: ${kinds.join(" ")}`);
  for (const p of broken) {
    const why = [
      p.status >= 400 || p.status === 0 ? `status ${p.status}` : "",
      p.errors.length ? `errors: ${p.errors.slice(0, 2).join(" | ")}` : "",
      p.mainText < 20 ? "empty main" : "",
      p.deadLinks.length ? `${p.deadLinks.length} dead links` : "",
      p.inertButtons.length ? `buttons that do nothing: ${p.inertButtons.join(", ")}` : "",
    ].filter(Boolean);
    console.log(`  BROKEN ${p.path}: ${why.join("; ")}`);
  }
  console.log(broken.length === 0 ? `PASS ${ui}` : `FAIL ${ui}: ${broken.length} broken pages`);
  failed = broken.length > 0;
} catch (error) {
  console.error(`FAIL ${ui}: ${(error as Error).message}`);
} finally {
  if (server.pid) process.kill(-server.pid, "SIGTERM");
}
process.exit(failed ? 1 : 0);
