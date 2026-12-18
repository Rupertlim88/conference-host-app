# Five-page AMS site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the five approved AMS 2027 pages live at the host app's demo address on Vercel, in place of the matches graph, with the conference API's matches for "your talk" marked on each page.

**Architecture:** A new Next.js app, `site/`, takes the graph's place as the host app's only front end; the graph moves unchanged to `archived-ui/graph/`. Its server components read through the backend's tRPC caller. The matches come from one stored record: the conference API's matches:search answers, either pasted by the owner exactly as `npm run match` prints them, or fetched from the API by the owner with one button. The pages never call the conference API themselves, so they keep working while the AWS copy is off.

**Tech Stack:** Next.js 16.3.2 App Router, React 19.2.8, tRPC 11 with zod, Drizzle with `postgres`, Better Auth (Google), Vitest, Playwright, Vercel.

**Spec:** the approved mock-ups (phone https://claude.ai/artifact/R2GkSmAgQKH6kZeusAVHEf, website https://claude.ai/artifact/48KzGSAQ7nWYWoULkNj8Yq) and the user's words in chat: "keep both options" (paste the match JSON, or the API call), "this is the only thing you should have in production right now", everything else in the archive folder.

## Global Constraints

- Only what AMS's public programme shows is stored or shown; AMS is credited on every page ("Programme details from the American Meteorological Society (AMS) 2027 programme").
- Sign-in with Google is required for every page but the sign-in page; anyone with a Google account may sign in.
- Only the owners named in the `MATCHES_OWNERS` setting (comma-separated emails) may change the matches; with it unset, nobody can.
- A paste is checked against the conference API's contract (`MatchesSearchResponseSchema`) and refused with a plain reason; the paste text is never logged.
- The site shows the API's own words for why two talks meet (`descriptions[0]`), never invented text.
- Times are shown on the meeting's clock (America/Denver), labelled MST.
- Every new file opens with the bold sentence of its rule; every rule names its file (`npm run ties` stays green).
- No secrets or emails in the repository.

## Review Focus

- A paste of several answers printed one after another (as `npm run match` prints them), or of a JSON list, is read as all of them.
- A paste whose answers name talks AMS's programme does not hold still saves; those matches are simply not shown.
- No matches saved yet: every page still shows the programme, with a line saying no matches are loaded.
- An id in a page address that does not exist answers the site's not-found page, not an error.
- A signed-out visitor opening any page address lands on the sign-in page and returns to the programme after signing in.

---

### Task 1: Rules

**Files:** Modify `CLAUDE.md`, `data/CLAUDE.md`, `data/store/src/CLAUDE.md`, `backend/src/CLAUDE.md`, `contracts/src/CLAUDE.md`; create `site/CLAUDE.md`; `git mv graph archived-ui/graph` (its CLAUDE.md goes with it).

- [ ] Root rules 3, 15, 21, 23, 24, 30, 34, 39, 56 say the five-page site is the front end and the graph is archived; data rule 7 says the site shows the whole published programme; new lowest-level rules for every new file, each with *How:* and *File:* `needed` until its tie is verified.
- [ ] `npm run ties` lists the new rules as not yet tied and nothing broken. Commit.

### Task 2: Store

**Files:** Modify `data/store/src/tables.ts`, `index.ts`; create `data/store/src/saved-matches.ts`, `data/store/src/published.ts`, migration `0011_*`; tests `data/store/test/saved-matches.db.test.ts`, `published.db.test.ts`.

**Interfaces (produces):**
- `createSavedMatches(db, society)` → `{ latest(): Promise<SavedMatches | null>; save(m: { answers: unknown[]; source: "paste" | "api"; yourTalk: string; savedBy: string }): Promise<void> }`; `SavedMatches = { answers: unknown[]; source; yourTalk; savedBy; savedAt: Date }`. One row; saving replaces it.
- `createPublished(db, society)` → `{ contents(): Promise<Published>; talk(id): Promise<PublishedTalkDetail | null> }` where `Published = { meeting: { name; timeZone; city; venue }; tracks: { id; code; title; listed }[]; sessions: PublishedSession[]; talks: PublishedTalk[] }`, `PublishedSession = { id; number; title; kind; format; chairs; startsAt: Date | null; endsAt: Date | null; room; building; trackIds }` (published columns), `PublishedTalk = { id; sessionId; number; title; kind; startsAt; endsAt; room; presentingAuthor; trackIds; sort }` (no abstract), `PublishedTalkDetail = PublishedTalk & { abstract; authorLine; affiliations }`.

- [ ] Failing DB tests: `save` then `latest` returns what was saved; a second `save` replaces the first; `latest` is null before any save. `contents` returns every published talk and session of the AMS slice fixture with published times; `talk` returns the abstract, and null for an unknown id.
- [ ] Table `saved_matches` (`id smallint pk default 1`, `answers jsonb not null`, `source text check in ('paste','api')`, `your_talk text not null`, `saved_by text not null`, `saved_at timestamptz default now()`); `npm run db:generate`; read the migration.
- [ ] Implement; tests pass (`HOST_TEST_DATABASE_URL=… npx vitest run`). Commit.

### Task 3: Contracts and backend

**Files:** create `contracts/src/site.ts`; create `backend/src/site-matches.ts`, `backend/src/site-pages.ts`, `backend/src/site-router.ts`; modify `backend/src/gate.ts`, `backend/src/server.ts`, `backend/src/index.ts`; tests beside them in `backend/test/`.

**Interfaces (produces):**
- `readPaste(text: string): { ok: true; answers: MatchesSearchResponse[] } | { ok: false; reason: string }` — accepts one answer, a JSON list of answers, or answers printed one after another.
- `subjectsOf(answers): { talk: string; title: string }[]` — the papers the answers are about, in order.
- `yourMatches(answers, yourTalk): YourMatch[]` with `YourMatch = { talk; kind; score; shared; why }`, API order, first listing of each talk.
- `site-pages.ts` pure functions over `Published` and `YourMatch[]`: `conferencesPage`, `conferencePage(trackId)`, `sessionPage(sessionId)`, `talkPage(detail)`, `calendarPage(date | null)`; each returns the contract's form or null for an unknown id.
- tRPC `site` router: queries `conferences`, `conference({ id })`, `session({ id })`, `talk({ id })`, `calendar({ date? })`, `matches` (owner view: what is saved, whether you may change it, whether the API is set); mutations `paste({ text, yourTalk? })`, `ask({ talk })` (owner only, `FORBIDDEN` otherwise).
- Setting `MATCHES_OWNERS` (optional, comma-separated emails); the web app serves `site` instead of `graph`.

- [ ] Failing unit tests for `readPaste` (one, list, concatenated, not JSON, not the contract's form, empty), `yourMatches` (order, duplicates, unknown subject), each page function (matched sessions first in a time block, counts per conference and day, unknown ids null, no matches saved).
- [ ] Failing router tests: signed-out refused; non-owner `paste` refused; owner paste saves and pages show its matches; `ask` with no API set answers that it is not set.
- [ ] Implement; `npx vitest run` in `backend` passes; `npx tsc --noEmit` clean. Commit.

### Task 4: Site

**Files:** create `site/` (package `@repo/ams-site`): `app/` entry points (`layout.tsx`, `page.tsx`, `conferences/[id]/page.tsx`, `sessions/[id]/page.tsx`, `talks/[id]/page.tsx`, `calendar/page.tsx`, `matches/page.tsx`, `sign-in/page.tsx`, `not-found.tsx`, `api/auth/[...all]/route.ts`, `api/trpc/[trpc]/route.ts`, `api/keep-alive/route.ts`, `api/programme-map/route.ts`, `api/test-set/route.ts`, `api/recommendations/route.ts`); `views/` (`shell.tsx`, `guest.ts`, `conferences.tsx`, `conference.tsx`, `session.tsx`, `talk.tsx`, `calendar.tsx`, `match-panel.tsx`, `matches-editor.tsx`, `sign-in.tsx`, `site.css`); `next.config.mjs`, `vercel.json`, `package.json`, `tsconfig.json`, `eslint.config.js`, `playwright.config.ts`, `e2e/`. Modify root `package.json` (workspaces, scripts), `turbo.json` (boundaries tag `site`, `MATCHES_OWNERS` in globalEnv); move `scripts/graph-page.mjs` into the archive; regenerate `DEPENDENCIES.md`.

- [ ] Failing Playwright e2e (local DB, test sign-in): signed-out `/` shows "Sign in with Google"; signed-in `/` lists AMS conferences; owner pastes a fixture answer on `/matches`; page 1 shows the match count; clicking through page 2 → 3 → 4 reaches the matched talk with the API's reason; `/calendar` marks the matching sessions.
- [ ] Build the views from the mock-up's styles and structure; phone layout under 960px, website layout with the side menu from 960px.
- [ ] `npm run build` and e2e pass; `npm run ties` has no broken tie. Commit.

### Task 5: Prove and ship

- [ ] Update the verify-host-app skill for the site; drive the real app: paste a real `npm run match` answer, click through all five pages, save screenshots.
- [ ] Every test suite, `npm run deps:check`, `npm run ties`; secrets check.
- [ ] Pull request, merge to main; change `FRONT_END` to `site` in the conference API repo's `host-app-deploy.yml`; with the user's OK set `MATCHES_OWNERS` on Vercel; run the deploy; open the live address and check it.
