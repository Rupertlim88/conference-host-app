# Conference host app

A demo conference system for the American Meteorological Society's 2027 Annual Meeting, shown through the matches graph: one abstract's matches from the conference API, drawn in 3D. The app gets its matches from the conference API over HTTP, as any outside conference system would. It has no other link to the conference API.

The UIs the app had, the AMS app with its organiser and developer consoles and one front-end demo of each other society's conference site, are kept in `archived-ui/` to read and to restore from. Nothing there is installed, built, tested or deployed.

## What it needs to run by itself

This repo began as a copy of the host app from ConferenceApp. These were added so it runs by itself:

- a copy of the conference API's contract;
- the shared lint and TypeScript settings;
- the npm and Turborepo setup, with the same package versions as ConferenceApp;
- file paths fixed for the new layout.

## Layout

| Folder | What it holds |
| --- | --- |
| `graph` | `@repo/matches-graph`: the front end. The matches graph's page, and the small Next.js app that serves it at `/` and hands every request to the backend |
| `backend` | `@repo/host-backend`: the tRPC routers, and the client that calls the conference API |
| `data/store` | `@repo/host-store`: the Postgres schema, migrations and the programme loader |
| `data/programmes/ams2027` | AMS's published programme, public fields only |
| `contracts` | `@repo/host-contracts`: what passes between the host app's parts |
| `conference-api-contract` | `@repo/contracts`: a copy of the conference API's contract, which the backend uses to build and check its calls |
| `archived-ui` | The retired UIs, their CLAUDE.md files and their tools, as they were |
| `tooling` | Shared ESLint and TypeScript settings |

## Connecting to a conference API

To run on your own computer, set these in `graph/.env.local`, which git ignores:

| Setting | Meaning |
|---|---|
| `HOST_SOCIETY` | `ams` |
| `HOST_DATABASE_URL` | the host app's Postgres |
| `BETTER_AUTH_SECRET` | at least 32 random characters |
| `BETTER_AUTH_URL` | the app's address, such as http://localhost:3001 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in; without them the sign-in page says sign-in cannot start |
| `CONFERENCE_API_URL`, `CONFERENCE_API_KEY` | the conference API's address, and a key for the conference `ams-2027` from that local API's `issue-key` command |
| `CONFERENCE_API_KEY_AAAS_2027` | optional: a key for the conference `aaas-2027`, for the matches graph's AAAS papers. Without it, AAAS is still listed, and its matches are the answers the conference API gave earlier, if any are kept |
| `CONFERENCE_API_KEY_OHBM_2027` | optional: a key for the conference `ohbm-2027`, for the matches graph's OHBM papers. Without it, OHBM is still listed, and its matches are the answers the conference API gave earlier, kept in the backend's saved answers |
| `CONFERENCE_API_KEY_ASCO_2027` | optional: a key for the conference `asco-2027`, for the matches graph's ASCO papers. Without it, ASCO is still listed, and its matches are the answers the conference API gave earlier, kept in the backend's saved answers |
| `CRON_SECRET` | optional locally: the secret Vercel's daily cron sends to `/api/keep-alive`; without it, the route answers 401 |
| `TESTER_TOKEN` | optional: the secret, at least 32 characters, that the tester sends to its three requests; without it, those answer 503. `HOSTING.md` describes them |

Then run `npm run dev`, and open http://localhost:3001.

The hosted app gets its key only from the conference API's key workflow, which hands it straight to Vercel ([HOSTING.md](HOSTING.md), section 5).

Then send the programme to the API:

```bash
npm run load --workspace=@repo/host-store -- ams
npm run sync --workspace=@repo/host-backend
```

## The matches graph

The demo address, `/`, is the matches graph, and nothing else is served there but sign-in, the tester's three requests and the daily keep-alive: every other address is not found, and `/graph` redirects to `/`. A visitor who has not signed in gets the graph's own sign-in page, in the graph's look. The backend serves the page only the graph's two requests. The page draws one abstract's matches in 3D: the abstract is a pale-gold star in the middle, and each match the matching API gave sits around it, blue for the same field and amber for another. Choosing a match frames it beside the abstract and shows its abstract and why the two meet, in the API's words.

The header chooses the conference and what the graph shows. The conferences are AMS's, the meeting the demo holds, AAAS's: the 100 Science Advances papers of 9 and 16 October 2026, ASCO's: 55 papers in ASCO journals of 2025 and 2026, and OHBM's: 55 papers in brain-mapping journals of 2025 and 2026. The backend reads them from PubMed by id and keeps them for a day. Choosing ASCO or OHBM opens straight on its demo paper. The backend asks the matching API about each conference with that conference's own key.

- **From the test set** (AMS only): one of the abstracts the tester's test set tests, the demo's fixed abstract first. The backend asks the matching API for its matches in the whole conference.
- **Paste an abstract** (any conference): a title, which may be left out, and the abstract of one of the conference's papers. The backend finds which paper it is, by its title, then by its abstract, then by sharing at least two thirds of its words. It then asks the matching API for that paper's matches in the whole conference. A text that is none of the conference's papers is said to be so. The text is never stored, logged or sent anywhere.

While the API is still judging, the page shows how long it has waited and asks again every 30 seconds. The page holds no data of its own: it asks the backend's `graph.view` and `graph.fromText` requests, on the address that serves it. The fonts come from Google Fonts, with the device's own fonts behind them.

The page's own files in `graph/` use none of the host app's code; only the app's routes, in `graph/app/`, call the backend. The app serves the page as one built string, `graph/page.built.mjs`, because its bundler renames the code the page inlines. After changing the graph, run `npm run graph-page`; the graph's tests fail while the built page is out of date. Its browser tests need Chromium: set `CHROMIUM_PATH` when Playwright's own copy is not installed.

## Checks

```bash
npm ci
npm run boundaries && npm run lint && npm run check-types && npm run test
npm run test:scripts && npm run deps:check
uv run pytest
```

The store and backend database tests run only when `HOST_TEST_DATABASE_URL` and `HOST_BACKEND_TEST_DATABASE_URL` point at a Postgres database. The graph app's end-to-end tests (`npm run e2e --workspace=graph`) build their backend from `graph/.env.local`, so they need its database; they start the built app themselves.

## The conference API's contract

`conference-api-contract` is a copy. When the conference API's contract changes, copy the new version here and run the checks. To confirm its generated JSON Schema and OpenAPI files still match its zod source, run `npm run emit --workspace=@repo/contracts`; `git diff` should show nothing.

To put the app online, follow `HOSTING.md`.

`docs/parked-rules.md` holds rules deleted from the CLAUDE.md files that are not used in this version. Nothing in it is in force.
