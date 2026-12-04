# The matches graph takes the UI's place: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The host app's only front end is the matches graph, served by a small Next.js app in `graph/`. Every UI is
kept in `archived-ui/`, where no tool builds, tests, lints, installs or tie-checks it.

**Architecture:** `graph/` keeps its page modules and gains `app/` route handlers that call `getHostServer()` from
`@repo/host-backend`, as the AMS app's routes do today. The backend's `handleTrpc` serves a router that holds only the
graph's two requests. Vercel's root folder moves from `ui/apps/ams` to `graph`.

**Tech Stack:** Next.js 16.3.2 (route handlers only), tRPC v11, Better Auth, Turborepo with npm workspaces.

**Spec:** `docs/superpowers/specs/2026-12-04-graph-replaces-ui-design.md`

## Global Constraints

- Same Vercel project, same address, same `/api/auth` path, so Google's redirect address stays valid.
- The tester exchange keeps its form: the `ui` field stays, with `ams` its one accepted value.
- No database change.
- Security headers on every response: `X-Content-Type-Options: nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin`, `Content-Security-Policy: frame-ancestors 'none'`, `X-Frame-Options: DENY`,
  `Strict-Transport-Security: max-age=63072000; includeSubDomains`.
- Vercel: region `pdx1`, cron `/api/keep-alive` at `0 6 * * *`. `/api/test-set` and `/api/trpc` keep `maxDuration =
  300`.
- The repo is public: no real abstracts, titles or keys go in it.

## Review Focus

1. A signed-in visitor calls a console or attendee request (`organiser.*`, `developer.*`, `talk`): the answer is not
   found. Test: `server.test.ts`, the graph-only router has only `graph`.
2. A request to an old UI page such as `/talks/1` or `/organiser`: the answer is not found, not a UI page. Test: the
   graph app's hosting test.
3. `/graph?error=1` from an old bookmark or a failed sign-in: it redirects to `/`, keeping the query. Test: the route test.
4. A new CLAUDE.md or code file under `archived-ui/`: the tie check ignores it. Test: `claude-ties.test.mjs`.
5. `npm ci` on Vercel from the root folder `graph`: it installs only the workspaces, and none of the archive. Check: a
   clean `npm ci` and the graph app's build.

---

### Task 1: Move every UI into `archived-ui/`

**Files:** `ui/` → `archived-ui/`; `scripts/equip.mjs` and `scripts/equip.test.mjs` → `archived-ui/scripts/`;
`package.json`; `turbo.json`; `scripts/claude-ties.mjs` and its test; `scripts/dependencies.test.mjs`;
`package-lock.json`; `DEPENDENCIES.md`.

- [ ] Restore the branch's latest society UIs from `0cdd439` (`git checkout 0cdd439 -- ui/apps package-lock.json
  DEPENDENCIES.md`), so the archive holds them at their latest.
- [ ] Failing test in `claude-ties.test.mjs`, `"the archived UIs are not counted"`: a repo with `archived-ui/CLAUDE.md`,
  `archived-ui/apps/ams/CLAUDE.md` holding a rule tied to a missing file, and `archived-ui/apps/ams/stray.tsx` gives no
  broken tie and no untied file or rule.
- [ ] `check()` drops every path under `archived-ui/` before it reads anything. Replace the `ui/` fixtures in the
  entry-point test with `graph/app/...` ones; drop the `proxy.ts` entry-point pattern.
- [ ] `git mv ui archived-ui`, then move the equip script and its test. Root `package.json`: drop `ui/apps/*` from the
  workspaces, drop the `equip` script, `dev` becomes `turbo run dev --filter=@repo/matches-graph`. `turbo.json`: drop
  `HOST_SHOW_UI` and the `host-ui` tag; the `graph` tag may depend on `host-backend` and `tooling`.
- [ ] `npm install`, then `npm run deps`. `dependencies.test.mjs` fixtures use `graph` in place of `ui/apps/*`.
- [ ] `npm run test:scripts` and `npm run ties` pass. Commit.

### Task 2: The graph app

**Files:** create `graph/app/route.ts`, `graph/app/graph/route.ts`, `graph/app/api/auth/[...all]/route.ts`,
`graph/app/api/trpc/[trpc]/route.ts`, `graph/app/api/{test-set,programme-map,recommendations,keep-alive}/route.ts`,
`graph/next.config.mjs`, `graph/vercel.json`, `graph/tsconfig.json`, `graph/eslint.config.js`,
`graph/playwright.config.ts`, `graph/e2e/hosting.e2e.ts`. Modify `graph/package.json`, `graph/sign-in.mjs` and its test,
`backend/src/server.ts`, `backend/test/server.test.ts`.

**Interfaces:**
- Produces: `graphApiRouter = router({ graph: graphRouter })` exported from `server.ts`. `handleTrpc` serves it.
  `appRouter`, `createHostCaller` and `callerFor` stay.
- Consumes: `getHostServer()`, with `viewer`, `handleAuth`, `handleTrpc`, `handleTestSet`, `handleProgrammeMap`,
  `handleRecommendations` and `handleKeepAlive`.

- [ ] Failing test in `server.test.ts`: `graphApiRouter`'s procedures are exactly `graph.view` and `graph.fromText`.
- [ ] Add `graphApiRouter`; `handleTrpc` uses it. Backend tests pass.
- [ ] Failing test in `sign-in.test.mjs`: the sign-in asks to come back to `/`, and on error to `/?error=1`. Change
  `sign-in.mjs`; `npm run graph-page`.
- [ ] Routes, as the AMS app's routes are today: `/` serves `graphPageHtml` to a signed-in guest, else `signInPageHtml`,
  `no-store`. `/graph` answers 308 to `/`, keeping the query.
- [ ] `graph/package.json`: scripts `dev` and `start` on port 3001, `build`, `lint`, `check-types`, `e2e`;
  dependencies `next` 16.3.2, `react` and `react-dom` 19.2.8, and `@repo/host-backend`; dev dependencies for types,
  eslint and Playwright, with the versions the AMS app pins.
- [ ] `hosting.e2e.ts`: security headers on `/`; `/graph` redirects to `/`; `/talks/1`, `/organiser` and `/sign-in` are
  not found; the keep-alive answers 401 without its secret; `/api/programme-map` answers 401 without the token; a
  `developer.settings` tRPC call is not found.
- [ ] `turbo run build lint check-types test --filter=@repo/matches-graph...`, then the e2e suite against the built app
  with a local database. Commit.

### Task 3: Rules, skill, docs

- [ ] Root `CLAUDE.md`, `graph/CLAUDE.md`, `backend/src/CLAUDE.md`, as the spec's Rules section lists. Each change is
  reported in the chat, file by file.
- [ ] `server.ts` heading stays its rule's bold sentence; rule 2's text names the graph-only router.
- [ ] `verify-host-app`: one app, `graph`, on port 3001; launch builds `graph`; drives `/`. Its `lib.mjs` tests pass.
- [ ] `README.md` and `HOSTING.md` describe the graph app. `npm run ties` passes. Commit.

### Task 4: Ship

- [ ] Full checks: `npm run test:scripts`, `npm run ties`, `npm run deps:check`, `turbo run test lint check-types
  build`, the database tests.
- [ ] Local run with the verify skill: sign in, the graph at `/`, a tester request with and without the token.
- [ ] PR to main, CI green, squash-merge (test mode).
- [ ] API repo: `host-app-equip.yml` writes `rootDirectory: graph`; run it; redeploy.
- [ ] Live: `/` serves the graph's sign-in page with the headers; `/graph` redirects; `/organiser` is not found; a
  tester request without the token is refused; Google sign-in starts.
