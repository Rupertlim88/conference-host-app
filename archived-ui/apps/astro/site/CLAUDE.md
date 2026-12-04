# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The programme module reads the sample programme and gives typed days, tracks, sessions and talks.** It types the sample's conference, tracks, sessions and talks; lists each day's and each track's sessions in time order, each session's talks and the meeting's time blocks; finds sessions and talks by every word of a query; and lists every presenter once, with their talks.
   *How:* code alone: it reads the sample once, when the site is built; its tests check that every session has a talk, that ids are unique, that every talk's session and every session's tracks exist, that every session and talk falls on a day of the meeting, and that the sample has at least 60 talks across at least four tracks.
   *File:* `programme.ts`

3. **The sample programme is ASTRO 2026's public sessions, each with up to three of its talks.** It holds the meeting's days, its tracks, every session that has presentations, with its code, title, type, tracks, day, time, room and description, and up to three real talks per session, with their abstract number, title, presenter, authors, affiliations, time and abstract.
   *How:* code and Claude: a script Claude wrote reads the portal's public pages (the session list, each session's page and the chosen talks' pages) and writes the sample; Claude chose which events to leave out and which slots are not talks, and checked the counts and a sample of sessions and talks against the portal; the programme module's tests check the result.
   *File:* `programme/`

4. **Every word the UI shows is in its English text file.** Menus, headings, labels, buttons, the gold boxes' labels and the footer all come from it, through next-intl; only the programme's own titles and names come from the sample.
   *How:* code alone: next-intl reads it for every page and fails the page on a missing word; the crawl visits every page.
   *File:* `text/`

### The look and the frame

5. **The theme gives the demo a look close to the society's portal, in its own colours and type.** A deep violet header band, a sky-blue menu rail, magenta buttons, lavender session cards and a dark blue bar over each day, in plain Tailwind, with a gold for our version.
   *How:* code and Claude: Tailwind builds it; Claude compared the crawl's screenshots with the portal's.
   *File:* `theme.css`

6. **The frame gives every page the header, the menu rail, the footer and the Their site / Our version switch.** The header holds the demo's name and mark, a search box and the switch; the rail links to every kind of page and to each day, and folds into a menu on a phone; the footer says the site is a demo and links to the society's own portal; it also shows the page for an address that leads nowhere.
   *How:* code alone: it reads the visitor's last choice of version from a cookie; the crawl opens every page from the home page and fails on any link that leads nowhere.
   *File:* `frame.tsx`

### The pages

7. **The home page greets the visitor with the meeting's big tiles and its days at a glance.** Four big tiles lead to the full schedule, the abstracts, the tracks and My Schedule, and each day of the meeting links to its schedule, with its number of sessions.
   *How:* code alone: the crawl opens it and every page it links to.
   *File:* `home.tsx`

8. **The full schedule lists every session by day, as cards with room, time and track tags, with a tab for each day.** It shows all days or one, with a filter list of tracks, and each session as a card with its date badge, linked code and title, room, time, track and type tags and a bookmark; it also gives the other pages the card, the breadcrumbs and the meeting's clock.
   *How:* code alone: the crawl opens every day's schedule and every session it lists.
   *File:* `schedule.tsx`

9. **The tracks pages list the meeting's tracks, and every session in each track.** The tracks page lists every track with its number of sessions; each track's page lists its sessions as cards.
   *How:* code alone: the crawl opens every track's page.
   *File:* `tracks.tsx`

10. **The session page shows a session's place, time, tracks and description, and lists its presentations.** It shows the session's type, code and title, room, time, tags and description, a bookmark, and each talk in the sample with its time and speaker, linked to the talk's page.
   *How:* code alone: the crawl opens every session it reaches and every talk it lists.
   *File:* `session.tsx`

11. **The talk page shows one presentation: its session, time, room, presenters, authors and abstract.** It shows the abstract number and title, the presenter, the authors and their affiliations, and the abstract, or the session's description for a talk that has no abstract, with a link back to the session.
   *How:* code alone: the crawl opens the talks it reaches and checks each page has content.
   *File:* `talk.tsx`

12. **The search page finds sessions and abstracts by a word of their title, a speaker or an abstract number.** With no query, it says what to type and lists the tracks to browse; with one, it lists the matching abstracts and sessions.
   *How:* code alone: the programme module's tests check the search; the crawl presses the search button.
   *File:* `search.tsx`

13. **The speakers page lists every presenter in the sample, with their affiliation and talks.** Presenters are listed by name under each letter, with links to their talks.
   *How:* code alone: the programme module's tests check each presenter is listed once; the crawl opens the page.
   *File:* `people.tsx`

14. **My Schedule keeps the sessions a visitor saves in their own browser and lists them by time block.** A bookmark on every session card and session page saves the session or takes it off; My Schedule lists every time block of each day with the sessions saved in it.
   *How:* code alone: the saved sessions stay in the visitor's browser only; the crawl presses each bookmark and checks the page changes.
   *File:* `my-schedule.tsx`

### Our version

15. **Our version adds a gold-outlined box in each of five places, and a switch in the header shows or hides them.** Each box has a small gold label saying what changed, and, until the conference API is connected, one line saying matches appear there once it is; the five places are the related talks, the tracks to visit, the best talks of the day, the picks for each time block and the talk to come for in each session.
   *How:* code alone: the switch keeps the visitor's choice in a cookie; the crawl presses the switch on every kind of page and checks the page changes.
   *File:* `ours.tsx`
