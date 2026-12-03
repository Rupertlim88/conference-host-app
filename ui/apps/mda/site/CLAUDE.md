# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The sample programme is the 2026 MDA conference's public agenda, with abstracts from its Abstract Library.** It holds the sessions transcribed from MDA's agenda with their talks and speakers, and the abstract text, topic, number and author line of each oral presentation and chosen poster, in the demo's own simple shape.
   *How:* Claude transcribes the agenda document into a plain list in its scratch pad; code reads that list, matches each oral presentation to the Abstract Library by its title, picks fifteen posters for each poster day across the disease areas, downloads those public abstract pages slowly and writes the file; the programme tests check that every session has talks or a panel's description, ids are unique, every talk's session exists and every time falls on a conference day.
   *File:* `programme/`

3. **The sample programme gives the pages typed days, tracks, sessions and talks.** It reads the sample, and gives the pages each day's, track's and session's sessions and talks in time order, the time blocks of a list of sessions, a search over titles, author lines and names, and everyone named on a talk, by surname.
   *How:* code alone: the file's types describe the sample, and TypeScript checks the sample against them; the programme tests check its lists, its order and its search.
   *File:* `programme.ts`

4. **Every word the demo shows is in one English text file.** Every label, heading and sentence the pages show is read from it through next-intl; names, titles and abstracts come from the programme.
   *How:* Claude writes the words in the demo's own phrasing, never MDA's; next-intl fails the page if a key is missing, and the crawl visits every page.
   *File:* `text/`

### The look and the frame

5. **The look: the MDA conference site's colours and type, in the demo's own shades.** A white header, purple bands and headings, an amber rule under titles and mint marks, close to MDA's site but not its exact colours.
   *How:* code alone: Tailwind reads the colours; Claude compares the crawl's screenshots with MDA's site.
   *File:* `theme.css`

6. **The frame gives every page the header, the navigation, the footer and the switch between their site and our version.** The white header shows the demo's name and mark, the switch and the menu, which folds on a phone; the purple band opens each page with its title; the footer says the demo is not MDA's site; the switch flips between Their site and Our version, remembers the choice in this browser, and says when our version is on.
   *How:* code alone; the crawl clicks the switch and every menu link on each kind of page and fails if one does nothing or leads nowhere.
   *File:* `frame.tsx`

### The pages

7. **Home welcomes the visitor and opens every part of the programme.** It shows the conference, a card for each part of the menu and a link to each day, in the demo's own words.
   *How:* code alone; the crawl opens every link it shows.
   *File:* `home.tsx`

8. **The agenda lists each day's sessions by time, with each session's track and room.** The agenda page shows a button for each day; each day's page lists its sessions in time order, each with its time, track, title, type and room.
   *How:* code alone: the programme gives the sessions in time order, and the programme tests check that order; the crawl opens every day.
   *File:* `schedule.tsx`

9. **The tracks page lists the conference's tracks, and each track's page lists its sessions by day.** Each track shows how many sessions it holds.
   *How:* code alone; the crawl opens every track.
   *File:* `tracks.tsx`

10. **A session's page shows when and where it is, and lists its talks with their speakers.** It shows the session's day, time, room, type and track, a button to add it to My Agenda, its description when it has one, and its talks with their time, or a poster's number, title and speakers.
    *How:* code alone; the programme tests check that every session has talks or a description, and the crawl opens every session it reaches and clicks the agenda button.
    *File:* `session.tsx`

11. **A talk's page shows its title, topic, number, authors, place in the programme and abstract.** The topic, authors and number sit in a purple box under the title, then the abstract text, or a line saying none is published, and a link to the abstract in MDA's library.
    *How:* code alone; the crawl opens every talk it reaches.
    *File:* `talk.tsx`

12. **The Abstract Library lists every abstract in the demo as a card, and searches sessions and talks by title or name.** A search box sends the words in the address; with no words, the page shows every abstract as a card with its title, number, opening lines and topic.
    *How:* code alone; the programme tests check the search, and the crawl submits the form.
    *File:* `search.tsx`

13. **The speakers page lists everyone named on a talk, by surname, with links to their talks.** A row of letters picks the first letter of the surname.
    *How:* code alone; the crawl opens every letter.
    *File:* `people.tsx`

14. **My Agenda keeps the sessions a visitor saves, in this browser, and lists them by day and time block.** Adding and removing work from each session's page; with nothing saved, the page says how to save.
    *How:* code alone: the list is kept in the browser's local storage, and the crawl clicks the agenda button.
    *File:* `my-schedule.tsx`

### Our version

15. **Our version adds a gold box wherever the matching API's results will show.** Each box has a small gold label saying what changed and, until the conference API is connected, one line saying that matches appear there once it is; it shows only in our version. The five kinds are the talks related to a talk, the tracks ranked for the attendee's abstract, the day's best talks, two picks for each time block and the talk to come for in a session.
    *How:* code alone: the box reads the switch in the frame; Claude checks the crawl's screenshots of our version for each box.
    *File:* `ours.tsx`
