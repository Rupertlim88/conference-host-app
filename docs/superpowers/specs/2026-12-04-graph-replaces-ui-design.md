# The matches graph takes the UI's place

## Intent

The user's words: "there's a lot of infrastructure, and at the top of the infrastructure is the way you show it. It's
either the UI or the graph, so we just replace the UI for the graph." And: "the various different UIs we just move
into a archived UI folder." The user also said the rules may change to match what is decided here.

Why: the matches graph is now how the conference API is shown to societies. The UIs imitate societies' own conference
systems, and the demo already hides them, because a society that saw one could sue (the rule that the demo opens
straight to the graph and no UI appears on it). Moving them out makes "no UI anywhere" a fact of the code instead of a
setting.

## Goals

- The host app's top layer is the matches graph: one small Next.js app in the graph's folder. It serves the graph at
  the demo address, the graph's own sign-in page, and every route the infrastructure answers today.
- Every UI moves, unchanged, into one archived UI folder. Nothing in it is built, tested, linted, tie-checked,
  installed or deployed.
- Everything below the top layer stays as it is: the backend, the data layer, the host app's contract, the link to the
  conference API, PubMed, the saved answers, and the tester's three requests.
- Visitors see no change: the same address, Google sign-in, then the graph.

## Non-goals

- No change to what the graph does or how it looks.
- No change to the form of the tester exchange. The tester decides that form (the rule that the true form of the
  exchange is what the tester decides), so the test set's `ui` field stays, and `ams` stays its one accepted value.
- No database change. No table is dropped, since that would delete data.
- The archived UIs are not kept working. They are kept to read and to restore from.

## Anti-goals

- A UI page reachable anywhere on the demo.
- Losing the demo address or Google sign-in. Google's redirect address must stay valid, so the same Vercel project,
  the same domain and the same `/api/auth` path stay.
- Breaking the tester's three requests or the daily keep-alive that stops the free database pausing.
- Serving the consoles' requests to anyone who signs in. Today any Google account can sign in, and the gate checks only
  sign-in, so any visitor can call the consoles' requests, such as resetting the programme or starting a send to the
  conference API, which costs money. With no UI, nothing needs them served.

## Constraints

- The stack stays fixed: Next.js on Vercel, tRPC with zod, Better Auth, Drizzle with Supabase, Turborepo with npm
  workspaces.
- One rule per file, each file's heading its rule's bold sentence, and the tie check passing. Test first.
- Test mode: finished work merges into main through a pull request.
- The rule to keep only one version of everything forbids old code "left in a folder of old files". The user asked for
  an archived UI folder, which settles it: that rule changes to allow the archive (host app rule on conflicts: the
  user's words decide).
- The global CLAUDE.md in the conference API repo describes the host app as having "a UI of its own for each
  prospective conference" and keeping its UIs side by side. Those rules change only when the user directly asks. The
  host app's copies of them are changed by Claude.

## Approaches

1. **The graph takes the UI's place (picked).** The UI folder is replaced by one small app for the graph, which serves
   the graph and every route the infrastructure needs. Vercel points at it once. One front end, nothing to switch.
2. **The graph becomes one more UI version and is equipped.** Keeps the swap-a-UI machinery, but with every UI
   archived it would choose from a list of one, and it keeps "equipped UI" ideas the graph does not need.
3. **The AMS app stays as the graph's shell, with its pages deleted.** Least work, but the graph would live in a folder
   built as AMS's look-alike, and "no UI anywhere" would stay a setting.

The user picked 1.

## The design

### Folders

- `graph/` becomes the front end. It keeps its page modules, tests and built page, and gains a Next.js app: its
  routes, its Next config with the security headers the AMS app sends today, and its Vercel config with the daily
  keep-alive cron and the region. Its package stays `@repo/matches-graph`.
- `ui/` moves whole to `archived-ui/` at the repository root: its CLAUDE.md files, its README, every UI folder, the
  equip setting and the UI tooling. The society UIs that were built further on this branch but never merged go in at
  their latest state.
- The root workspaces list drops `ui/apps/*`. The tie check, lint, tests, the dependency list and the build skip
  `archived-ui/`. `DEPENDENCIES.md` and the lockfile are regenerated.

### Routes in the graph app

| Path | Answer |
| --- | --- |
| `/` | the graph for a signed-in guest, else the graph's own sign-in page (today's `/graph`) |
| `/graph` | a redirect to `/`, so old links and bookmarks still work |
| `/api/auth/[...all]` | sign-in, unchanged, so Google's redirect address stays valid |
| `/api/trpc/[trpc]` | only the graph's two requests |
| `/api/test-set`, `/api/programme-map`, `/api/recommendations` | the tester's three requests, unchanged, each with its secret token |
| `/api/keep-alive` | unchanged, called by the daily cron |
| anything else | not found |

The sign-in page's return address becomes `/`.

### Backend

- The backend gains one tRPC handler that serves only the graph's requests. The graph app uses it.
- The attendee app's and the consoles' requests stay in the backend as infrastructure, as the user described it, but
  no front end serves them. A UI brought back from the archive could serve them again.
- Nothing else changes.

### Vercel

- The same project and the same address. Its root folder changes from `ui/apps/ams` to `graph`. That is set through
  the conference API repo's host-app equip workflow, which today writes `ui/apps/<ui>`: it changes to write the graph's
  folder. That is a workflow change in the API repo, which no rule there names, so it needs no CLAUDE.md change.
- The settings (database, sign-in secret, Google, the conference API's address and key, the tester's token) are the
  project's and carry over.
- Order: merge first. The first main build fails, because `ui/apps/ams` is gone, so the live site keeps the last good
  deployment. Then the root folder is switched and the project redeployed.

### Rules

In the host app repo, Claude changes these and reports each change:

- **Root CLAUDE.md.**
  - The CLAUDE.md tree: the UI entries become one entry for the archive, whose CLAUDE.md files stay as they were and
    whose rules do not apply while archived.
  - The rules on what the host app is and how it is built: the front end is the matches graph; the UIs are retired to
    the archived UI folder, and bringing one back is the user's call. This covers the rules on each society's UI, the
    full AMS build, the standalone conference system, our versions beside the society's site, UI versions, swapping
    UIs, the equip setting, the three parts and their folders, and the demo showing only the graph.
  - The stack drops shadcn/ui with Tailwind and next-intl, which were the UIs' tools.
  - The firm line that the consoles require sign-in becomes: the graph requires sign-in.
  - The tester exchange: each test set names the meeting it is for, AMS, in its unchanged `ui` field.
  - The tie rules: the graph app's framework files count with the one file they hand over to, and the archive is not
    counted.
  - The one-version rule allows the archived UI folder.
- **The graph's CLAUDE.md.** It is served by its own app at the demo address, and its sign-in returns to the graph.
- **The backend code's CLAUDE.md.** The server serves the front end only the graph's requests.

In the conference API repo, only on the user's direct ask: the global rule on the conference app's two parts, and the
rule to keep only one version, both of which describe the host app's side-by-side UIs.

## Proof

- Tests: the graph's, the backend's with the database, the tie check, lint, types, and a build of the graph app.
- Locally, with the verification skill rewritten for the graph app:
  - sign in with the test helper and see the graph at `/`;
  - paste an abstract;
  - the tester's requests answer with the token and refuse without it;
  - the keep-alive answers;
  - a console request is not served.
- Live, after the switch:
  - `/` shows the graph's sign-in page, and `/graph` redirects to `/`;
  - Google sign-in starts and returns to the same address;
  - a console request is not served;
  - a tester request without the token is refused.

## Left to the builder

- The Next app's exact file layout inside `graph/`.
- How each tool skips `archived-ui/`.
- The rewrite of the verification skill.
- The exact wording of each rule change, within what is written above.
