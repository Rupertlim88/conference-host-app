# SSE demo UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

1. **The sample programme holds Evolution 2026's in-person sessions, with real talks and abstracts.** It keeps, as data, every in-person session with its type, day, time and room, as the meeting's online program lists them, and up to three talks from each session that holds talks, those with an abstract first, each with its start time or poster code's place, title, authors and affiliations, and the abstract printed in the programme book, trimmed to about 120 words. The session types stand as the programme's strands, each saying whether its sessions hold talks.
   *How:* code builds it, from the online program's list page and the programme book, both public: a script in Claude's scratch pad reads the list page for every session, and the book's text, with its fonts, for each session's talks, matching the two by day and title; Claude checked every session of the book against the list, and the programme's tests check that every session of a kind that holds talks has a talk, that ids are unique, that every talk's session and every session's type exist, and that every time falls on a conference day and every talk within its session.
   *File:* `programme/`

2. **The programme reader gives the pages typed days, session types, sessions and talks.** It reads the sample programme once and gives every page the same typed lists, and the few lookups they need: a session, talk or type by id, a day's sessions in time blocks, every presenter with their talks, and a search by words.
   *How:* code alone: TypeScript checks the sample against the reader's types when the UI is built, and the programme's tests check the time blocks and the search.
   *File:* `programme.ts`

3. **Every word the UI shows is kept in one English text file.** No page holds its own wording: the frame, every page and our version's boxes read their text from this one file, through next-intl, which also formats every date and time in the meeting's time zone.
   *How:* code alone: next-intl reports any missing text when a page is built, and the crawl of every page checks that each one renders.
   *File:* `text/`

### The look and the frame

4. **The look follows the Evolution online program's colours and type.** It sets the program's grey page, pale banner, lime band and steel-blue bars, and a plain sans-serif, through Tailwind.
   *How:* code alone: Tailwind builds the styles; the crawl's screenshots are compared by Claude with the meeting's online program.
   *File:* `theme.css`

5. **The frame gives every page the banner, navigation, footer and version switch, and the page for a missing address.** The banner carries the demo's logo mark and name, and the steel-blue bar the four links of the navigation (Program, Sessions by Type, Presenters, Search/Filter Program), folded into a menu at phone width; a thin band above the banner holds the switch between their site and our version.
   *How:* code alone: the crawl visits every page from home and fails on any link that leads nowhere or button that does nothing.
   *File:* `frame.tsx`

### The pages

6. **The home page introduces the meeting and leads into its program.** It names the meeting, and leads to each day, through the day tabs and a summary of each day, and to each type of session.
   *How:* code alone: the crawl starts from it and follows every link.
   *File:* `home.tsx`

7. **The program shows each day's sessions in time blocks, with a tab for every day.** Each day has its own page, with the day tabs, the time zone the times are in, and every session of the day under the bar of its time block, with its type and room.
   *How:* code alone: one page is built for each conference day, and the crawl visits each.
   *File:* `schedule.tsx`

8. **The sessions-by-type pages list every type of session and each type's sessions.** The overview shows each type with what it holds and how many sessions it has, and each type's page lists its sessions.
   *How:* code alone: one page is built for each type, and the crawl visits each.
   *File:* `tracks.tsx`

9. **Each session page shows the session and all its presentations.** It gives the session's day, time, room and type, and lists its presentations with their start times, titles and authors, or says that a session of its type has none.
   *How:* code alone: one page is built for each session, and the crawl visits each.
   *File:* `session.tsx`

10. **Each talk page shows the presentation, its authors and its abstract.** It gives the presentation's title, time, room, authors with their affiliations, presenter first, its session and its abstract, and lists the session's other presentations.
   *How:* code alone: one page is built for each presentation, and the crawl visits each.
   *File:* `talk.tsx`

11. **The search page finds presentations and sessions by any word.** A search box finds every session and presentation whose title, type, room, author, affiliation or abstract holds every word typed, ignoring case and accents.
   *How:* code alone: the search runs on the page's address, so every result can be linked; the programme's tests check it, and the crawl submits the search box.
   *File:* `search.tsx`

12. **The presenters page lists every author with their presentations.** Authors are listed by family name, each with their affiliation where published and links to their presentations.
   *How:* code alone: the list is derived from the presentations, so every author has one; the crawl follows every link.
   *File:* `people.tsx`

### Our version

13. **Our version adds gold boxes where the matching API's results will show, and a switch that shows them.** The switch flips the whole site between their site and our version, says which one is showing, and remembers the choice in the browser; in our version, five kinds of gold box appear, each with a small gold label saying what changed: related talks, sessions to visit, the best talks of the day, sessions for each time block, and the talk to come for in each session. Until the conference API is connected, each box says only that matches appear once it is connected.
   *How:* code alone: the boxes are on every page from the start and the switch only shows or hides them; the crawl clicks the switch on each kind of page and checks that the page changes.
   *File:* `ours.tsx`
