# ASPB demo UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

1. **The sample programme holds Plant Biology 2026's public sessions and talks.** It keeps, as data, what the meeting's own pages published: the five days, the four strands of the program, every session with its type, day, chair, and its time and room where given, and every published talk with its title and speaker. It holds no abstracts, because none were public, and no personal data beyond the speakers' names and affiliations as published.
   *How:* Claude gathered it from the meeting's public pages and wrote it by hand; the programme's tests check that every session has a talk or a description, that ids are unique, that every talk's session and every session's strand exist, and that every time falls on a conference day.
   *File:* `programme/`

2. **The programme reader gives the pages typed days, strands, sessions and talks.** It reads the sample programme once and gives every page the same typed lists, and the few lookups they need: a session, talk or strand by id, a day's sessions in blocks, every speaker with their talks, and a search by words.
   *How:* code alone: TypeScript checks the sample against the reader's types when the UI is built, and the programme's tests check the lists it gives.
   *File:* `programme.ts`

3. **Every word the UI shows is kept in one English text file.** No page holds its own wording: the frame, every page and our version's boxes read their text from this one file, through next-intl, which also formats every date in the meeting's time zone.
   *How:* code alone: next-intl reports any missing text when a page is built, and the crawl of every page checks that each one renders.
   *File:* `text/`

### The look and the frame

4. **The look follows the Plant Biology site's colours and type.** It sets the meeting's cream, teal, rust and orange, a serif for headings and a plain sans-serif for text, and the striped band in the meeting's colours, through Tailwind.
   *How:* code alone: Tailwind builds the styles; the crawl's screenshots are compared by Claude with the meeting's own site.
   *File:* `theme.css`

5. **The frame gives every page the header, navigation, footer and version switch, and the page for a missing address.** The header carries the demo's logo mark and name, the four links of the navigation (Agenda, Program Overview, Speakers, Search), folded into a menu at phone width, and a thin band above it with the switch between their site and our version; each page's dark title band, with its breadcrumb, also comes from here.
   *How:* code alone: the crawl visits every page from home and fails on any link that leads nowhere or button that does nothing.
   *File:* `frame.tsx`

### The pages

6. **The home page introduces the meeting and leads into its programme.** It names the meeting, its dates and place, and leads to the agenda, the program overview, each day at a glance and each strand.
   *How:* code alone: the crawl starts from it and follows every link.
   *File:* `home.tsx`

7. **The agenda shows each day's sessions, grouped into plenary and concurrent blocks.** Each day has its own page, with a tab for every day, and lists that day's sessions under one heading per strand.
   *How:* code alone: one page is built for each conference day, and the crawl visits each.
   *File:* `schedule.tsx`

8. **The programme overview lists the programme's strands and each strand's sessions.** The overview shows each strand with its description and number of sessions, and each strand's page lists its sessions.
   *How:* code alone: one page is built for each strand, and the crawl visits each.
   *File:* `tracks.tsx`

9. **Each session page shows the session and all its talks.** It gives the session's type, day, time and room where published, strand and chair, and lists its talks, or, where the talks were not published, the session's description.
   *How:* code alone: one page is built for each session, and the crawl visits each.
   *File:* `session.tsx`

10. **Each talk page shows the talk, its speakers and its abstract, or says where the abstract is.** It gives the talk's title, speakers and session, and says that the abstract was open only to registrants, since none was public; it also lists the session's other talks.
   *How:* code alone: one page is built for each talk, and the crawl visits each.
   *File:* `talk.tsx`

11. **The search page finds talks and sessions by any word.** A search box finds every session and talk whose title, speaker, chair or description holds every word typed, ignoring case and accents.
   *How:* code alone: the search runs on the page's address, so every result can be linked; the crawl submits the search box.
   *File:* `search.tsx`

12. **The speakers page lists every speaker with their talks.** Speakers are listed alphabetically, each with their affiliation where published and links to their talks.
   *How:* code alone: the list is derived from the talks, so every speaker has a talk; the crawl follows every link.
   *File:* `people.tsx`

### Our version

13. **Our version adds gold boxes where the matching API's results will show, and a switch that shows them.** The switch flips the whole site between their site and our version, and remembers the choice in the browser; in our version, five kinds of gold box appear, each with a small gold label saying what changed: related talks, parts of the program to visit, the best talks of the day, sessions for each block, and the talk to come for in each session. Until the conference API is connected, each box says only that matches appear once it is connected.
   *How:* code alone: the boxes are on every page from the start and the switch only shows or hides them; the crawl clicks the switch on each kind of page and checks that the page changes.
   *File:* `ours.tsx`
