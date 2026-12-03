# Conference host app

A demo conference system: for the American Meteorological Society's 2027 Annual Meeting, Isobar Meetings, with an attendee app, an organiser console and a developer console; and, beside it, one front-end demo of each other society's conference site. The app gets its talk matches from the conference API over HTTP, as any outside conference system would. It has no other link to the conference API.

## What it needs to run by itself

This repo began as a copy of the host app from ConferenceApp. These were added so it runs by itself:

- a copy of the conference API's contract;
- the shared lint and TypeScript settings;
- the npm and Turborepo setup, with the same package versions as ConferenceApp;
- file paths fixed for the new layout.

## Layout

| Folder | What it holds |
| --- | --- |
| `ui/apps/ams` | The AMS app, in Next.js |
| `ui/apps/<id>` | One self-contained front-end demo per society (`aaas`, `asco`, `ohbm`, …); `ui/equipped` names the equipped UI, set with `npm run equip -- <id>` |
| `backend` | `@repo/host-backend`: the tRPC routers, and the client that calls the conference API |
| `data/store` | `@repo/host-store`: the Postgres schema, migrations and the programme loader |
| `data/programmes/ams2027` | AMS's published programme, public fields only |
| `contracts` | `@repo/host-contracts`: what passes between the host app's parts |
| `conference-api-contract` | `@repo/contracts`: a copy of the conference API's contract, which the backend uses to build and check its calls |
| `graph` | `@repo/matches-graph`: the matches graph, one abstract's matches drawn as a 3D page |
| `tooling` | Shared ESLint and TypeScript settings |

## Connecting to a conference API

To run against a conference API on your own computer, set these in the app's `.env.local` (see the app's README for the full list):

- `CONFERENCE_API_URL`: the API's address.
- `CONFERENCE_API_KEY`: a key for the conference `ams-2027` from that local API's `issue-key` command.
- `CONFERENCE_API_KEY_AAAS_2027` (optional): a key for the conference `aaas-2027`, which the matches graph uses for AAAS's papers. Without it, AAAS is still listed in the graph and its matches show as unavailable.

The hosted app gets its key only from the conference API's key workflow, which hands it straight to Vercel ([HOSTING.md](HOSTING.md), section 5).

Then send the programme to the API:

```bash
npm run load --workspace=@repo/host-store -- ams
npm run sync --workspace=@repo/host-backend
```

## The matches graph

The demo address opens straight to the matches graph, at `/graph`, and shows nothing of any UI: every other page of the AMS app, its sign-in included, sends the visitor to the graph. A visitor who has not signed in gets the graph's own sign-in page, in the graph's look. To see the AMS UI, on your own computer or in checks, set `HOST_SHOW_UI=true`; the verify skill and the end-to-end tests set it themselves. The page draws one abstract's matches in 3D: the abstract is a pale-gold star in the middle, and each match the matching API gave sits around it, blue for the same field and amber for another. Choosing a match frames it beside the abstract and shows its abstract and why the two meet, in the API's words.

The header chooses the conference and what the graph shows. The conferences are AMS's, the meeting the demo holds, and AAAS's: the 100 Science Advances papers of 9 and 16 October 2026, which the backend reads from PubMed by id and keeps for a day. The backend asks the matching API about each conference with that conference's own key.

- **From the test set** (AMS only): one of the abstracts the tester's test set tests, the demo's fixed abstract first. The backend asks the matching API for its matches in the whole conference.
- **Paste an abstract** (any conference): a title, which may be left out, and the abstract of one of the conference's papers. The backend finds which paper it is, by its title, then by its abstract, then by sharing at least two thirds of its words. It then asks the matching API for that paper's matches in the whole conference. A text that is none of the conference's papers is said to be so. The text is never stored, logged or sent anywhere.

While the API is still judging, the page shows how long it has waited and asks again every 30 seconds. The page holds no data of its own: it asks the backend's `graph.view` and `graph.fromText` requests, on the address that serves it. The fonts come from Google Fonts, with the device's own fonts behind them.

The graph's code lives in `graph/` and uses none of the host app's code; `npm run boundaries` fails if it does. The app serves the page as one built string, `graph/page.built.mjs`, because its bundler renames the code the page inlines. After changing the graph, run `npm run graph-page`; the graph's tests fail while the built page is out of date. Its browser tests need Chromium: set `CHROMIUM_PATH` when Playwright's own copy is not installed.

## Checks

```bash
npm ci
npm run boundaries && npm run lint && npm run check-types && npm run test
npm run test:scripts && npm run deps:check
uv run pytest
```

The store and backend database tests run only when `HOST_TEST_DATABASE_URL` and `HOST_BACKEND_TEST_DATABASE_URL` point at a Postgres database. The end-to-end tests (`npm run e2e --workspace=ams`) need a running conference API with the society's programme sent and matches stored.

## The conference API's contract

`conference-api-contract` is a copy. When the conference API's contract changes, copy the new version here and run the checks. To confirm its generated JSON Schema and OpenAPI files still match its zod source, run `npm run emit --workspace=@repo/contracts`; `git diff` should show nothing.

To put the app online, follow `HOSTING.md`.

`docs/parked-rules.md` holds rules deleted from the CLAUDE.md files that are not used in this version. Nothing in it is in force.
