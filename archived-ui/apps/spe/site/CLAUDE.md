# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The sample programme is ATCE 2026's public technical programme, with paper titles and authors.** It holds every session with its number, stream, time, location, description and chairs, and two or three papers per session with their SPE paper numbers and author lines, in the demo's own simple shape, and no abstract text.
   *How:* code alone: scripts in Claude's scratch pad read ATCE's public programme listing, download each session's public page slowly, keep only those fields and write the file; the programme tests check that every session has papers or a description, ids are unique, every paper's session exists and every time falls on a conference day.
   *File:* `programme/`

3. **The sample programme gives the pages typed days, streams, sessions and papers.** It reads the sample, and gives the pages each day's, stream's and session's sessions and papers in time order, the time blocks of a list of sessions, a search over titles and author lines, and everyone named on a paper, by surname.
   *How:* code alone: the file's types describe the sample, with no abstract text, and TypeScript checks the sample against them; the programme tests check its lists, its order and its search.
   *File:* `programme.ts`

4. **Every word the demo shows is in one English text file.** Every label, heading and sentence the pages show is read from it through next-intl; names and titles come from the programme.
   *How:* Claude writes the words in the demo's own phrasing, never SPE's; next-intl fails the page if a key is missing, and the crawl visits every page.
   *File:* `text/`

### The look and the frame

5. **The look: the ATCE programme's colours and type, in the demo's own shades.** A white header, a navy menu bar with an amber mark under the chosen item, blue links and amber rules, close to ATCE's site but not its exact colours.
   *How:* code alone: Tailwind reads the colours; Claude compares the crawl's screenshots with what ATCE's site shows.
   *File:* `theme.css`

6. **The frame gives every page the header, the navigation, the footer and the switch between their site and our version.** The white header shows the demo's name and mark, the meeting and the switch; the navy bar holds the menu, which folds on a phone; the footer says the demo is not SPE's site; the switch flips between Their site and Our version, remembers the choice in this browser, and says when our version is on.
   *How:* code alone; the crawl clicks the switch and every menu link on each kind of page and fails if one does nothing or leads nowhere.
   *File:* `frame.tsx`

### The pages

7. **Home welcomes the visitor and opens every part of the programme.** It shows a welcome in the demo's own words, a tile for each part of the menu, and a link to each day.
   *How:* code alone; the crawl opens every link it shows.
   *File:* `home.tsx`

8. **The technical programme lists each day's sessions by time block.** The Technical Program page lists the days; each day's page has a tab for every day and its sessions grouped by start time, each with its number, title, time, stream and location.
   *How:* code alone: the programme gives the sessions in time order, and the programme tests check that order; the crawl opens every day.
   *File:* `schedule.tsx`

9. **The streams page lists the kinds of session ATCE's programme filters by, and each stream's page lists its sessions by day.** Each stream shows how many sessions it holds.
   *How:* code alone; the crawl opens every stream.
   *File:* `tracks.tsx`

10. **A session's page shows when and where it is, its description and chairs, and lists its papers with their authors.** It shows the session's number, stream, day, time and location, a button to save it to My Schedule, its description with its chairs, and each paper's time, title, SPE number and author line.
    *How:* code alone; the programme tests check that every session has papers or a description, and the crawl opens every session and clicks the save button.
    *File:* `session.tsx`

11. **A paper's page shows its title, number, authors and place in the programme, and points to OnePetro for its abstract.** It shows the day, time and location, the SPE paper number, the author line, a note that the abstract is in OnePetro with a link to it, and the session's description.
    *How:* code alone: the programme holds no abstract text to show; the crawl opens every paper it reaches.
    *File:* `talk.tsx`

12. **Search finds sessions and papers by words in their titles or their author lines.** A search box sends the words in the address, and the page lists the sessions and papers holding every word.
    *How:* code alone; the programme tests check the search, and the crawl submits the form.
    *File:* `search.tsx`

13. **The authors page lists everyone named on a paper, by surname, with links to their papers.** A row of letters picks the first letter of the surname; the names come from each author line's names before its affiliations.
    *How:* code alone: a pattern for initials and surnames picks the names out of each author line, and Claude spot-checks the result; the crawl opens every letter.
    *File:* `people.tsx`

14. **My Schedule keeps the sessions a visitor saves, in this browser, and lists them by day and time block.** Saving and removing work from each session's page; with nothing saved, the page says how to save.
    *How:* code alone: the list is kept in the browser's local storage, and the crawl clicks the save button.
    *File:* `my-schedule.tsx`

### Our version

15. **Our version adds a gold box wherever the matching API's results will show.** Each box has a small gold label saying what changed and, until the conference API is connected, one line saying that matches appear there once it is; it shows only in our version. The five kinds are the papers related to a paper, the streams ranked for the attendee's abstract, the day's best papers, two picks for each time block and the paper to come for in a session.
    *How:* code alone: the box reads the switch in the frame; Claude checks the crawl's screenshots of our version for each box.
    *File:* `ours.tsx`
