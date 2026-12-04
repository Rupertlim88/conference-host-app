# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The sample programme is IMMUNOLOGY2026's program, kept as data.** It holds every day and every coded session of the meeting's public Program Guide, with its type, time, room, sponsor and chairs, and every speaker and talk title the meeting's own program pages name; never an abstract's text.
   *How:* code alone: scripts read the public Program Guide and the meeting's program pages once and wrote the data; the programme tests check that ids are unique, every talk's session and every session's type exist, every time falls on a meeting day, and there are at least 60 talks over at least four session types.
   *File:* `programme/`

3. **Every word the demo shows sits in one English text file.** Each page reads its words from it through next-intl.
   *How:* code alone: next-intl loads the file for every page and stops the build with an error if a page asks for a word the file lacks.
   *File:* `text/`

4. **One reader turns the sample programme into typed days, session types, sessions, talks and speakers.** It also groups sessions into time blocks, reads each hour in Boston time, lists speakers by surname and searches codes, titles, rooms, speakers and institutions.
   *How:* code alone: the programme tests check the ids, the times, the speaker list and the search.
   *File:* `programme.ts`

### The look and the frame

5. **The look follows the IMMUNOLOGY2026 site: a white header with indigo capitals, deep indigo tiles and boxed date tabs.** It uses its own colours close to the society's.
   *How:* code alone: Tailwind builds the look; the crawl's screenshots are compared by eye with the society's site.
   *File:* `theme.css`

6. **Every page shares one frame: the header with the demo's name, the menu, the footer, and the switch between their site and our version.** The demo's name says it is a demo, its mark is its own, and the switch is remembered in the visitor's browser.
   *How:* code alone: the crawl visits every page from the home page and clicks the switch and the menu, failing if one does nothing.
   *File:* `frame.tsx`

### The pages

7. **Home introduces the meeting and links to every part of the program.** It links to each day with its daily theme, each session type and each major symposium.
   *How:* code alone: the crawl starts here and fails on any link that leads nowhere.
   *File:* `home.tsx`

8. **The full program shows each day as a list of session cards, as the meeting site does.** Each card shows the session's code on an indigo tile, its type, title, time and room, and links to the session; each day shows its theme.
   *How:* code alone: the crawl opens every day and fails on an empty or broken page.
   *File:* `schedule.tsx`

9. **Session types list the meeting's kinds of session, and each opens its sessions.** The kinds are the meeting's own, from major symposia and block symposia to exhibitor workshops and poster sessions.
   *How:* code alone: the crawl opens every session type and fails on an empty or broken page.
   *File:* `tracks.tsx`

10. **Each session has its own page with its code, time, room, chairs and speakers.** Where the society lists a session's speakers only in a meeting planner the demo cannot read, the page says so instead of inventing any; a button adds the session to My planner.
   *How:* code alone: the crawl opens every session and clicks its buttons, failing if one does nothing.
   *File:* `session.tsx`

11. **Each talk has its own page with its speakers, session, time and place, but never the abstract text.** It says that AAI licenses its abstracts for publication in The Journal of Immunology.
   *How:* code alone: the data holds no abstract text, and the crawl opens every talk and fails on an empty or broken page.
   *File:* `talk.tsx`

12. **Speakers lists everyone named in the program, by surname, with links to their talks.**
   *How:* code alone: the programme tests check that each speaker is listed once, in surname order, with every talk; the crawl opens every link.
   *File:* `people.tsx`

13. **Search finds sessions and talks by any word in their codes, titles, rooms, speakers or institutions.**
   *How:* code alone: the programme tests check search by code and by institution; the crawl submits the search form.
   *File:* `search.tsx`

14. **My planner keeps the sessions a visitor adds, by time block, in their own browser.** Nothing leaves the browser.
   *How:* code alone: the crawl clicks the add button on a session page and fails if nothing changes.
   *File:* `my-schedule.tsx`

### Our version

15. **Our version adds five gold boxes where the matching API's results will show.** Related talks sit on each talk page; session types ranked for the attendee's abstract on the list of session types; the best talks for the attendee on each day of the full program; up to two recommended sessions for each time block on My planner; and the talk to come for on each session page. Each box has a small gold label saying what changed and, until the conference API is connected, one line saying so, never made-up matches.
   *How:* code alone: the crawl flips the switch on every kind of page; the screenshots show the boxes.
   *File:* `ours.tsx`
