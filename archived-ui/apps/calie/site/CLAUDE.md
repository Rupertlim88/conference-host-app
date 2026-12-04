# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The sample programme is kept as one JSON file of the edition the demo copies.** It holds Spring Forward 2027 as CALIE has published it so far: the conference, its days, its tracks, every programme block of the schedule at a glance with its time and place, and the talks whose titles, speakers and descriptions are public.
   *How:* Claude copies the public pages on CALIE's site by hand into the file, never inventing a talk, speaker or description; code checks it in the programme tests (every session has a talk or a description, ids are unique, every talk's session exists, every time falls on a conference day).
   *File:* `programme/`

3. **The programme is read once and handed out as typed tracks, sessions, talks and people.** It sorts the sessions by time, finds any track, session or talk by its id, groups a day's sessions into time blocks, gathers every speaker once with their talks, and finds sessions and talks holding every word of a search.
   *How:* code alone; the programme tests check each answer against the data.
   *File:* `programme.ts`

4. **Every word the UI shows is kept in one English text file.** The demo's name and mark, the navigation, every heading, label, button and message, and the gold labels of our version.
   *How:* Claude writes the words in the demo's own phrasing; code reads them through next-intl, and the type check fails on a key that is missing.
   *File:* `text/`

### The look and the frame

5. **The look follows the society's site, in the demo's own colours.** A light purple band at the top, a white header, a dark green band with the conference's dates in bright green, rounded pill tabs, and plain sans-serif type, close to CALIE's event pages but in colours of the demo's own.
   *How:* Claude chooses the colours from screenshots of CALIE's site; code sets them as Tailwind theme colours.
   *File:* `theme.css`

6. **Every page sits in one frame: header, navigation, footer and the switch between their site and ours.** The header carries the demo's own name, which says it is a demo, and its own text mark, never CALIE's logo; the pill tabs lead to the overview, schedule, tracks, speakers, My Schedule and search, marking the one open; the footer says the demo is not CALIE's site and links to CALIE's programme.
   *How:* code alone; the crawl of every page checks that each link opens a working page and that the switch changes the page.
   *File:* `frame.tsx`

7. **What a visitor picks is kept in their own browser.** The choice between their site and our version, and the sessions saved to My Schedule, stay in the browser, with nothing sent anywhere; where the browser blocks storage, the choice lasts until the page is reloaded.
   *How:* code alone; the crawl checks that the switch and the save button each change the page.
   *File:* `keep.ts`

### The pages

8. **The home page introduces the conference and leads to every part of the programme.** It shows what the demo holds, the counts of sessions, talks, tracks and speakers, a link to each day's schedule and to each track.
   *How:* code alone, from the programme.
   *File:* `home.tsx`

9. **The schedule shows one day at a time, session by session.** Day tabs, as on CALIE's schedule at a glance, open each day; each session shows its time, title, room, tracks, how many talks it has and its type.
   *How:* code alone, from the programme; the crawl opens every day.
   *File:* `schedule.tsx`

10. **The tracks page lists every track, and each track's page lists its sessions.** Each track shows its short description and how many sessions it has; its page lists those sessions with their day and time.
    *How:* code alone, from the programme.
    *File:* `tracks.tsx`

11. **A session's page shows its time, room, tracks and talks.** It shows the session's description where CALIE gives one, a button to add it to My Schedule, and each talk with its speakers and the start of its abstract; where the talks are not public yet it says so.
    *How:* code alone, from the programme.
    *File:* `session.tsx`

12. **A talk's page shows its title, speakers, session and abstract.** Since CALIE publishes no research abstracts, the talk's description as CALIE published it stands in for the abstract.
    *How:* code alone, from the programme.
    *File:* `talk.tsx`

13. **Search finds sessions and talks by any word in them.** A visitor types words; the page lists every session and talk that holds them all, in its title, description or speakers.
    *How:* code alone; the programme tests check the search.
    *File:* `search.tsx`

14. **The speakers page lists every speaker with their talks.** Each speaker appears once, with the affiliation CALIE published and a link to each of their talks.
    *How:* code alone; the programme tests check that each speaker appears once.
    *File:* `people.tsx`

15. **My Schedule keeps the sessions a visitor saves, by time block.** It lists every time block of every day, with the sessions saved for it, or a link to that day when none is saved; a button on each session's page saves it or takes it off.
    *How:* code alone, with the saved sessions kept in the visitor's own browser.
    *File:* `my-schedule.tsx`

### Our version

16. **Our version adds a gold box wherever the matching API's results will show.** A switch in the header flips between their site and our version. Our version adds five gold-outlined boxes, each with a small gold label saying what changed: related talks on each talk's page; the tracks to visit, ranked for the attendee's abstract, on the tracks page; the best talks for the attendee on each day's schedule; up to two picks for each time block on My Schedule; and the talk to come for on each session's page. Until the conference API is connected, each box holds one line saying that matches appear there once it is, and never made-up matches.
    *How:* code alone; the crawl checks that the switch changes the page, and Claude checks the boxes in screenshots of both versions.
    *File:* `ours.tsx`
