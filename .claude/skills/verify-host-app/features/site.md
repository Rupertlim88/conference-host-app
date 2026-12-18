# The site

The demo address shows AMS 2027's published programme in five pages: the conferences and symposia at `/`, one conference at `/conferences/<id>`, one session at `/sessions/<id>`, one talk at `/talks/<id>`, and the Meeting Calendar at `/calendar`. Every page marks the talks that match your talk, the talk the saved matches are for, in orange, with what they share and why they meet, in the conference API's words. A signed-out visitor gets the site's own sign-in page. An owner changes the matches on `/matches`, by pasting the match JSON the conference API printed or by asking the API for a talk's matches.

## Sub-features

- `sign-in`: a signed-out visitor at any page goes to `/sign-in?next=<that page>`, which names the meeting and offers **Sign in with Google**. A sign-in that did not finish (`?error=1`) says so.
- `matches`: an owner sees **Match JSON** with **Save the matches**, and **Talk id** with **Ask the conference API**. The status line says what was saved, or why nothing was. Anyone else sees what the matches are, "Only the owners can change the matches.", and no **Matches** item in the menu.
- `conferences`: `/` says how many conferences match your talk. A matched conference opens to its matched sessions, and the one holding your talk says "Your talk is here".
- `conference`: the heading card counts its matched talks and links to the first. The day chips mark the days holding a match, and a matched session has a line saying which of its talks match, and when.
- `session`: the heading card says which talks match. Each talk has its number, time, title and presenter. Matched talks are marked.
- `talk`: the date, time, room, abstract and authors. A matched talk shows "Why it matches your talk" above the abstract. Your talk is marked "Your talk".
- `calendar`: every session of one day. All-day sessions fold into one line, matched sessions come first in each block, and a block's other sessions fold under "N more in this block" when there are more than three.
- `frame`: the top bar names the meeting, shows MST and **Sign out**. The menu is at the side from 960 pixels wide, and opens from the top bar on a phone. Every page ends with AMS's credit.
- `not-found`: a conference, session, talk or day AMS does not publish gets the site's "Not found" page, in the frame.
- `sign-out`: **Sign out** ends the session and goes to `/sign-in`. The next visit asks to sign in again.
- `old-address`: `/graph` redirects to `/`.

## How to get to it (user POV)

- Open the demo address and sign in. An owner opens **Matches** in the menu.

## Driving it with look.mts

Preconditions:

- The baseline preconditions in the index hold.
- `site/.env.local` sets `MATCHES_OWNERS=owner@example.com`, before the launch.

- **Sign-in page.** `L ams /calendar gate --signed-out --expect "button=Sign in with Google"`. The `.aria.txt` starts with `http://localhost:3001/sign-in?next=%2Fcalendar`.
- **Failed sign-in.** `L ams "/sign-in?error=1&next=%2F" failed --signed-out --expect "button=Sign in with Google"`. The `.aria.txt` says "That sign-in did not finish."
- **Ask the API (owner).** `L ams /matches ask --owner --computer --fill "Talk id=498388" --click "button=Ask the conference API" --expect "status=Saved"`. The status says how many of its matches are in AMS's programme. If it says the talk is still being matched, run `verify.sh judge ams` and ask again.
- **Paste (owner).** Save a matches answer from the local API to a file, then `L ams /matches paste --owner --computer --fill "Match JSON=$(cat <file>)" --click "button=Save the matches" --expect "status=Saved"`. A refusal of the API instead pastes as "Nothing was saved. Answer 1 is the conference API's refusal, …".
- **Not an owner.** `L ams /matches guest --computer --expect "paragraph=Only the owners can change the matches."`. The `.aria.txt` has no **Matches** link in the menu and no **Match JSON** field.
- **The five pages.** After the matches are saved, run each on the phone and again with `--computer`:
  - `L ams / p1 --expect "heading=Conferences and Symposia"`. Read the `.aria.txt` for the matched conferences, and add `--click "group=<its match line>"` to open one.
  - `L ams /conferences/<a matched conference's id> p2`. The day chips and the matched session's line.
  - `L ams /sessions/<a matched session's id> p3`. The heading card says which talk matches.
  - `L ams /talks/<a matched talk's id> p4 --expect "region=Why it matches your talk"`, and `L ams /talks/498388 p4-yours`, which says "Your talk".
  - `L ams /calendar p5 --expect "heading=Meeting Calendar"`. The heading card counts the matched talks by day.
- **Not found.** `L ams /talks/1 missing --expect "heading=Not found"`.
- **Sign out.** `L ams /calendar out --computer --click "button=Sign out" --expect "button=Sign in with Google"`. The `.aria.txt` starts with `http://localhost:3001/sign-in`. The next signed-in look prints `signed in as` again.
- **Old address.** `curl -s -o /dev/null -w '%{http_code} %{redirect_url}' http://localhost:3001/graph` prints `308 http://localhost:3001/`.

## Gotchas

- Google sign-in is not set up locally, so the sign-in page also says "Sign-in could not start". That is right here. Looks sign in through the test helper.
- The pages show AMS's whole published programme, but the API answers only for talks the demo holds. Ask about `498388`, or another held talk.
- The local API's matches are placeholders: each says so in its "why". Check that the pages mark them and open to why, not that they are good.
- Saving matches replaces the ones before for everyone using that database.
- The app is a production build. After changing the site's code or look, stop and launch again before you drive it.
