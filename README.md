# Conference host app

A demo conference system for the American Meteorological Society's 2027 Annual Meeting, shown through the site: AMS 2027's published programme in five pages, with the conference API's matches for one talk marked on each. The app gets its matches from the conference API over HTTP, as any outside conference system would. It has no other link to the conference API.

The front ends the app had, the AMS app with its organiser and developer consoles, one front-end demo of each other society's conference site, and the matches graph, are kept in `archived-ui/` to read and to restore from. Nothing there is installed, built, tested or deployed.

## What it needs to run by itself

This repo began as a copy of the host app from ConferenceApp. These were added so it runs by itself:

- a copy of the conference API's contract;
- the shared lint and TypeScript settings;
- the npm and Turborepo setup, with the same package versions as ConferenceApp;
- file paths fixed for the new layout.

## Layout

| Folder | What it holds |
| --- | --- |
| `site` | `@repo/ams-site`: the front end. The site's five pages, its sign-in and matches pages, and the small Next.js app that serves them and hands every request to the backend |
| `backend` | `@repo/host-backend`: the tRPC routers, and the client that calls the conference API |
| `data/store` | `@repo/host-store`: the Postgres schema, migrations and the programme loader |
| `data/programmes/ams2027` | AMS's published programme, public fields only |
| `contracts` | `@repo/host-contracts`: what passes between the host app's parts |
| `conference-api-contract` | `@repo/contracts`: a copy of the conference API's contract, which the backend uses to build and check its calls |
| `archived-ui` | The retired front ends, their CLAUDE.md files and their tools, as they were |
| `tooling` | Shared ESLint and TypeScript settings |

## Connecting to a conference API

To run on your own computer, set these in `site/.env.local`, which git ignores:

| Setting | Meaning |
|---|---|
| `HOST_SOCIETY` | `ams` |
| `HOST_DATABASE_URL` | the host app's Postgres |
| `BETTER_AUTH_SECRET` | at least 32 random characters |
| `BETTER_AUTH_URL` | the app's address, such as http://localhost:3001 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in; without them the sign-in page says sign-in cannot start |
| `CONFERENCE_API_URL`, `CONFERENCE_API_KEY` | the conference API's address, and a key for the conference `ams-2027` from that local API's `issue-key` command |
| `MATCHES_OWNERS` | optional: the email addresses, separated by commas, of the people who may change the site's matches. Without it, nobody can |
| `CONFERENCE_API_KEY_AAAS_2027`, `CONFERENCE_API_KEY_OHBM_2027`, `CONFERENCE_API_KEY_ASCO_2027` | optional, and used only by the archived matches graph: keys for its other conferences. The site does not use them |
| `CRON_SECRET` | optional locally: the secret Vercel's daily cron sends to `/api/keep-alive`; without it, the route answers 401 |
| `TESTER_TOKEN` | optional: the secret, at least 32 characters, that the tester sends to its three requests; without it, those answer 503. `HOSTING.md` describes them |

Then run `npm run dev`, and open http://localhost:3001.

The hosted app gets its key only from the conference API's key workflow, which hands it straight to Vercel ([HOSTING.md](HOSTING.md), section 5).

Then send the programme to the API:

```bash
npm run load --workspace=@repo/host-store -- ams
npm run sync --workspace=@repo/host-backend
```

## The site

The demo address opens on the site's first page. A visitor who has not signed in gets the site's own sign-in page, which comes back to the page they asked for. Every other address the site does not have is its own not-found page, and `/graph` redirects to `/`. The backend serves the site only its own eight requests.

The five pages show AMS's whole published programme, as AMS published it:

- `/`: the conferences and symposia.
- `/conferences/<id>`: one conference's sessions, one day at a time.
- `/sessions/<id>`: one session's talks.
- `/talks/<id>`: one talk, with its abstract.
- `/calendar`: the Meeting Calendar, every session of one day.

Your talk is the talk the saved matches are for. Each page marks, in orange, the conferences, days, sessions and talks that hold a talk matching yours, with what it shares with yours and why the two meet, in the conference API's own words. Times are the meeting's clock, MST. Every page credits AMS for the programme.

The matches are the newest answers saved from the conference API. An owner, named in `MATCHES_OWNERS`, replaces them on `/matches` in one of two ways:

- **Paste the match JSON** the conference API printed: one answer, a list of answers, or several answers one after another. It must be what the conference API's contract says a matches search returns, or it is refused with the reason. The owner may name the talk it is for; otherwise it is the first talk the answers are for.
- **Ask the conference API** for a talk's matches in the whole conference. This needs `CONFERENCE_API_URL` and its key, and the API answers only about talks the demo has sent it.

The pages read the saved matches, so they work while the conference API is switched off. Anyone else signed in sees what the matches are, and that only the owners can change them. Signing out ends the session and goes back to the sign-in page.

The site's own code is in `site/views/`, its look in `site/look/`, with the Plus Jakarta Sans font kept beside the style sheet and its licence. The pages are rendered on the server and use no script of their own, apart from the sign-in button and the matches page's two forms. Its browser tests need Chromium: set `CHROMIUM_PATH` when Playwright's own copy is not installed.

## Checks

```bash
npm ci
npm run boundaries && npm run lint && npm run check-types && npm run test
npm run test:scripts && npm run deps:check
uv run pytest
```

The store and backend database tests run only when `HOST_TEST_DATABASE_URL` and `HOST_BACKEND_TEST_DATABASE_URL` point at a Postgres database. The site's end-to-end tests (`npm run e2e --workspace=@repo/ams-site`) build their backend from `site/.env.local`, so they need its database. They start the built app themselves, or check the app at `PLAYWRIGHT_BASE_URL` when it is set.

## The conference API's contract

`conference-api-contract` is a copy. When the conference API's contract changes, copy the new version here and run the checks. To confirm its generated JSON Schema and OpenAPI files still match its zod source, run `npm run emit --workspace=@repo/contracts`; `git diff` should show nothing.

To put the app online, follow `HOSTING.md`.

`docs/parked-rules.md` holds rules deleted from the CLAUDE.md files that are not used in this version. Nothing in it is in force.
