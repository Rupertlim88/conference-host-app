# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The sample programme is OHBM 2026's schedule at a glance, kept as data.** It holds every day, every session with its type, time and room, and the keynote and Talairach lectures with their speakers, as the society published them; breaks are left out.
   *How:* code alone: a script read the society's public Schedule at a Glance once and wrote the data; the programme tests check that ids are unique, every talk's session and every session's type exist, and every time falls on a meeting day.
   *File:* `programme/`

3. **Every word the demo shows sits in one English text file.** Each page reads its words from it through next-intl.
   *How:* code alone: next-intl loads the file for every page and stops the build with an error if a page asks for a word the file lacks.
   *File:* `text/`

4. **One reader turns the sample programme into typed days, session types, sessions and talks.** It also groups sessions into time blocks, reads each hour in Bordeaux time and searches titles, types, rooms and speakers.
   *How:* code alone: the programme tests check every session has talks unless the edition's talk lists are not public, every id is unique and every time falls on a meeting day.
   *File:* `programme.ts`

### The look and the frame

5. **The look follows the OHBM site: a navy header, a grey menu bar and plain white pages.** It uses its own colours close to the society's, and the purple-navy band of its schedule over each day.
   *How:* code alone: Tailwind builds the look; the crawl's screenshots are compared by eye with the society's site.
   *File:* `theme.css`

6. **Every page shares one frame: the header with the demo's name, the menu, the footer, and the switch between their site and our version.** The demo's name says it is a demo, its mark is its own, and the switch is remembered in the visitor's browser.
   *How:* code alone: the crawl visits every page from the home page and clicks the switch and the menu, failing if one does nothing.
   *File:* `frame.tsx`

### The pages

7. **Home introduces the meeting and links to every part of the programme.** It links to each day, each keynote and each session type.
   *How:* code alone: the crawl starts here and fails on any link that leads nowhere.
   *File:* `home.tsx`

8. **The schedule shows each day as a table of sessions, as the society's schedule at a glance does.** Each row gives the session's type, title, start, end and location, and links to the session.
   *How:* code alone: the crawl opens every day and fails on an empty or broken page.
   *File:* `schedule.tsx`

9. **Session types list the meeting's kinds of session, and each opens its sessions.** The kinds are the society's own: educational courses, keynotes, symposia, oral sessions, the Open Science Room, roundtables, SIG activities, industry symposia, posters and events.
   *How:* code alone: the crawl opens every session type and fails on an empty or broken page.
   *File:* `tracks.tsx`

10. **Each session has its own page with its time, room and talks.** Where the society did not publish a session's speakers on its own pages, the page says so instead of inventing any; a button saves the session to My schedule.
   *How:* code alone: the crawl opens every session and clicks its buttons, failing if one does nothing.
   *File:* `session.tsx`

11. **Each talk has its own page with its speakers, session, time and abstract.** Where no abstract is public, it says so.
   *How:* code alone: the crawl opens every talk and fails on an empty or broken page.
   *File:* `talk.tsx`

12. **Search finds sessions and talks by any word in their titles, types, rooms or speakers.**
   *How:* code alone: the programme tests check that search ignores case and finds nothing for an empty query; the crawl submits the search form.
   *File:* `search.tsx`

13. **My schedule keeps the sessions a visitor saves, by time block, in their own browser.** Nothing leaves the browser.
   *How:* code alone: the crawl clicks the save button on a session page and fails if nothing changes.
   *File:* `my-schedule.tsx`

### Our version

14. **Our version adds five gold boxes where the matching API's results will show.** Related talks sit on each talk page; session types ranked for the attendee's abstract on the list of session types; the best talks for the attendee on each day's schedule; up to two recommended sessions for each time block on My schedule; and the talk to come for on each session page. Each box has a small gold label saying what changed and, until the conference API is connected, one line saying so, never made-up matches.
   *How:* code alone: the crawl flips the switch on every kind of page; the screenshots show the boxes.
   *File:* `ours.tsx`
