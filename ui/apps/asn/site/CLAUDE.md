# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The sample programme is ASN Kidney Week 2026's public programme, with titles, authors and placement only.** It holds the Annual Meeting's sessions with their type, time, room, description and learning pathways, and two or three presentations per session with their abstract number, authors, affiliations and a link to ASN's page, in the demo's own simple shape, and no abstract text.
   *How:* code alone: scripts in Claude's scratch pad download ASN's public day, session and abstract pages slowly, keep only those fields, never the abstract text, and write the file; the programme tests check that every session has presentations, ids are unique, every presentation's session exists and every time falls on a meeting day.
   *File:* `programme/`

3. **The sample programme gives the pages typed days, learning pathways, sessions and presentations.** It reads the sample, and gives the pages each day's, pathway's and session's sessions and presentations in time order, the time blocks of a list of sessions, a search over titles and names, and everyone named on a presentation, by surname.
   *How:* code alone: the file's types describe the sample, with no abstract text, and TypeScript checks the sample against them; the programme tests check its lists, its order and its search.
   *File:* `programme.ts`

4. **Every word the demo shows is in one English text file.** Every label, heading and sentence the pages show is read from it through next-intl; names and titles come from the programme.
   *How:* Claude writes the words in the demo's own phrasing, never ASN's; next-intl fails the page if a key is missing, and the crawl visits every page.
   *File:* `text/`

### The look and the frame

5. **The look: Kidney Week's programme colours and type, in the demo's own shades.** A dark header band, a light grey page with white cards, blue headings, teal for the chosen day and orange accents, close to ASN's site but not its exact colours.
   *How:* code alone: Tailwind reads the colours; Claude compares the crawl's screenshots with ASN's site.
   *File:* `theme.css`

6. **The frame gives every page the header, the navigation, the footer and the switch between their site and our version.** The dark header shows the meeting, the switch, the demo's name and mark on a white bar with the menu, and the page title; the menu folds on a phone; the footer says the demo is not ASN's site and why abstracts are not shown; the switch flips between Their site and Our version, remembers the choice in this browser, and says when our version is on.
   *How:* code alone; the crawl clicks the switch and every menu link on each kind of page and fails if one does nothing or leads nowhere.
   *File:* `frame.tsx`

### The pages

7. **Home welcomes the visitor and opens every part of the programme.** It shows the meeting, a tab for each day and a card for each part of the menu, in the demo's own words.
   *How:* code alone; the crawl opens every link it shows.
   *File:* `home.tsx`

8. **The schedule lists each day's sessions by time block and session type.** The Annual Meeting page shows the day tabs; each day's page groups its sessions under their start time and then their session type, each with its time, room and type.
   *How:* code alone: the programme gives the sessions in time order, and the programme tests check that order; the crawl opens every day.
   *File:* `schedule.tsx`

9. **The learning pathways page lists Kidney Week's areas of interest, and each pathway's page lists its sessions by day.** Each pathway shows how many sessions it holds.
   *How:* code alone; the crawl opens every pathway.
   *File:* `tracks.tsx`

10. **A session's page shows when and where it is, its description and pathways, and lists its presentations.** It shows the session's type, title, date, time and location, a button to add it to the Agenda Builder, its description when it has one, its learning pathways, and a timeline of its presentations with their time, title and authors or speakers.
    *How:* code alone; the programme tests check that every session has presentations, and the crawl opens every session it reaches and clicks the agenda button.
    *File:* `session.tsx`

11. **A presentation's page shows its title, authors and place in the programme, and points to ASN's own page for the abstract.** It shows the abstract number, the session, day, time and room, and the authors with their affiliations, or the speakers of an invited presentation, and never the abstract text.
    *How:* code alone: the programme holds no abstract text to show; the crawl opens every presentation it reaches.
    *File:* `talk.tsx`

12. **Search finds sessions and presentations by words in their titles or their authors' names.** A search box sends the words in the address, and the page lists the sessions and presentations holding every word.
    *How:* code alone; the programme tests check the search, and the crawl submits the form.
    *File:* `search.tsx`

13. **The faculty page lists everyone named on a presentation, by surname, with links to their presentations.** A row of letters picks the first letter of the surname.
    *How:* code alone; the crawl opens every letter.
    *File:* `people.tsx`

14. **The Agenda Builder keeps the sessions a visitor saves, in this browser, and lists them by day and time block.** Adding and removing work from each session's page; with nothing saved, the page says how to save.
    *How:* code alone: the list is kept in the browser's local storage, and the crawl clicks the agenda button.
    *File:* `my-schedule.tsx`

### Our version

15. **Our version adds a gold box wherever the matching API's results will show.** Each box has a small gold label saying what changed and, until the conference API is connected, one line saying that matches appear there once it is; it shows only in our version. The five kinds are the presentations related to a presentation, the learning pathways ranked for the attendee's abstract, the day's best presentations, two picks for each time block and the presentation to come for in a session.
    *How:* code alone: the box reads the switch in the frame; Claude checks the crawl's screenshots of our version for each box.
    *File:* `ours.tsx`
