# Isobar Meetings 2027 (Demo), the AMS app

The host app's AMS version. It approximates the Confex Meeting App that AMS attendees will use at the 107th Annual Meeting (Denver, 10 to 14 January 2027), and shows that meeting's programme as published so far, from `@repo/host-backend`: every session, with a sample of five talks with an abstract from each conference, or, once a tester has sent one, the talks of the latest test set. Times show in Mountain time. It opens as AMS's meeting app: AMS's buttons and pages, and nothing more. The demo bar at the bottom, or pressing Control on its own, switches to Our improvements, where every change shows in a gold outline: each talk page gains a related-talks panel filled by the conference API; and around the demo's abstract, which the developer console sets, Conferences and Symposia puts first the other conferences holding its matches, each calendar day opens with its best talks, each time block opens with up to two recommended sessions, and a session's page marks the talk to come for. An outline shows even where the matching API has nothing for that place, and is then empty. Our improvements are listed one per line in `improvements/index.ts`; removing a line removes that improvement.

## Run it locally

1. Load the programme: `HOST_DATABASE_URL=... npm run load --workspace=@repo/host-store -- ams`
2. Run the conference API, with a conference named `ams-2027` and a key for it from the conference API's `issue-key` command (see the conference API's own README). Send it the programme with `npm run sync --workspace=@repo/host-backend`. Until a matching engine runs, fill the related-talks panels with placeholder matches: `npm run cli --workspace=@repo/conference-data -- seed-matches ams-2027 placeholder`, with the API's `MATCHING_ENGINE=placeholder`.
3. Put the settings in `ui/apps/ams/.env.local` (see the table), then `npm run dev --workspace=ams` and open http://localhost:3001.

| Setting | Meaning |
|---|---|
| `HOST_SOCIETY` | `ams` |
| `HOST_DATABASE_URL` | the host app's Postgres |
| `BETTER_AUTH_SECRET` | at least 32 random characters |
| `BETTER_AUTH_URL` | this app's address, such as http://localhost:3001 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in; without them the sign-in page says it is not set up |
| `CONFERENCE_API_URL`, `CONFERENCE_API_KEY` | the conference API's address, and a key from its `issue-key` command |
| `CONFERENCE_API_KEY_AAAS_2027` | optional: a key for the conference `aaas-2027`, for the matches graph's AAAS papers |
| `HOST_SHOW_UI` | optional: `true` shows this UI; unset, as on the demo, every page sends the visitor to the matches graph |
| `CRON_SECRET` | optional locally: the secret Vercel's daily cron sends to `/api/keep-alive`; without it, the route answers 401 |
| `TESTER_TOKEN` | optional: the secret, at least 32 characters, that the tester sends to `/api/programme-map`, `/api/test-set` and `/api/recommendations`; without it, those answer 503. `HOSTING.md` describes the three requests |

The organiser console is at `/organiser`, the developer console at `/developer` and the matches graph at `/graph`. Any signed-in guest can use all three. To put the app online, follow `HOSTING.md`.

End-to-end tests: `npm run e2e --workspace=ams`. They sign in through Better Auth's test helper, never through Google.
