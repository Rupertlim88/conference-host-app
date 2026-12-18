# The tester's requests

A separate program, the tester, measures the matching API's picks. It reads a map of AMS's whole published programme at `/api/programme-map`, posts a test set to `/api/test-set` (the talks for the demo to hold, and the abstracts to test, the first being the demo's abstract), and reads a report per abstract tested at `/api/recommendations?abstract=<id>`. Each request carries `Authorization: Bearer <TESTER_TOKEN>`. No page shows the test set itself, since the pages show AMS's whole published programme. A test set changes which talks the demo holds and sends, so it changes which talks **Ask the conference API**, on the matches page, can ask about.

## Sub-features

- `token`: without the right token every request gets 401 with `www-authenticate: Bearer`; with no `TESTER_TOKEN` set, every request gets 503.
- `map`: every time block, session and conference of the whole programme, with their talks. Breaks are left out. 4,369 talks: Paper.json's 4,531 entries less its 162 breaks.
- `test-set`: 202 with the programme version the send returned, after holding the talks and fixing the demo to the first asker. 400 with a plain message for another conference, an empty list, an id that is not a published talk (a break, or unknown), an asker not among the talks, an asker with no abstract, or a layout that disagrees with itself or names a session or conference AMS does not publish. 409 while another send runs.
- `layout`: a test set may carry `layout` (`timeBlocks`, `sessions`, `conferences`, the programme map's shapes). The matching API and the report follow the layout.
- `report`: one place per layout and key (`related`, `conference_outside`, `conference_inside`, `day`, `time_block`, `session`), each with `pool`, `shown`, `verdicts` and `notJudged`. 404 for an abstract the stored test set does not test.

## How to get to it (user POV)

- The tester calls the three requests over HTTP. No page links to them.
- On the matches page, an owner can ask the conference API about the talks the test set holds.

## Driving it with look.mts

Preconditions:

- The baseline preconditions in the index hold.
- `site/.env.local` sets `TESTER_TOKEN` to the output of `openssl rand -hex 24`, before the launch. Never print it. Read it in a helper, such as `T() { curl -s -H "authorization: Bearer $(grep '^TESTER_TOKEN=' site/.env.local | cut -d= -f2-)" "$@"; }`.
- The local conference API counts at most 5,000 new or changed talks a day for `ams-2027`. A test set changes about as many talks as it holds plus those it drops; the launch's own send of the sample is about 230. Check the count before you start: `psql "${HOST_DATABASE_URL%/*}/conf_ams_2027" -c 'select * from talk_changes_by_day order by day desc limit 1'`.

Steps:

- **Token.** For each of the three paths, `curl -s -o /dev/null -w '%{http_code}'` with no `authorization`, with `Bearer wrong`, and with `bearer <token>`: each prints `401`.
- **Map.** `T -o map.json http://localhost:3001/api/programme-map` gives 200. Its sessions and conferences together hold 4,369 distinct talk ids, every non-break id of `data/programmes/ams2027/107ANNUAL-Paper.json`, and no break. Joint session `75435` is in conferences `1956` and `1973`, and its talk `488210`, whose own conference is `1956`, is listed under both.
- **Test set.** Take about 40 talks from the map across two time blocks, such as every talk of sessions `76730` (498388's), `76814`, `76809`, `75709` and `76920` at `2027-01-13T10:45`, and `75520`, `75676` and `76799` at `2027-01-12T08:30`, with askers `["498388", "494841"]`. `T -X POST -H 'content-type: application/json' --data @test-set.json http://localhost:3001/api/test-set` gives `202 {"sentProgrammeVersion":"pv_..."}`. The newest row of `ams2027.sync_runs` is `sent` with that version and `sent` equal to the held talks with an abstract, and `.verify/run/conference-api.log` has a `talks:write` that completed with 200. Then seed matches as launch does: `npm run -s cli --workspace=@repo/conference-data -- seed-matches ams-2027 placeholder` in the conference API's repository, with `CONFERENCE_ADMIN_URL`, `CONFERENCE_DATABASE_URL` and `CONTROL_DATABASE_URL` set as `verify.sh` sets them.
- **Held.** `psql "$HOST_DATABASE_URL" -c 'select count(*) from ams2027.talks'` counts the held talks. `L ams /matches tester-held --owner --computer --fill "Talk id=494841" --click "button=Ask the conference API" --expect "status=Saved"`: the API answers for an asker the test set holds. If it says the talk is still being matched, run `verify.sh judge ams` and ask again.
- **Report.** `T "http://localhost:3001/api/recommendations?abstract=498388"` gives 200 with every layout, the asker in none of its pools, and in every place `pool` equal to the talks of `verdicts` plus `notJudged`. The placeholder engine judges only a few talks, so most of each pool is in `notJudged`.
- **Refusals.** Post a test set with an unknown id, with an asker not among its talks, with `"conference": "ams-2026"`, with a break, and with `498948` (TEST SSO, no abstract) as the asker: each gives 400 and a plain message naming the problem, and the stored test set is unchanged. `T "http://localhost:3001/api/recommendations?abstract=485648"` gives 404.
- **Restore.** `psql "$HOST_DATABASE_URL" -c 'delete from ams2027.test_set'`, then `verify.sh stop ams` and `verify.sh launch ams`, which loads the sample again and sends it.

## Gotchas

- Loading keeps the latest test set: a launch after a test set holds the test set's talks, not the sample, until the `ams2027.test_set` row is deleted.
- Each POST sends the programme. When the local API's daily count passes 5,000 it answers 429, the send fails, and the test set answers 502; **Ask the conference API** then asks about the API's last programme until midnight UTC.
