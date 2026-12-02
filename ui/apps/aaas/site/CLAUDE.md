# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The programme

2. **The sample programme is the public 2027 Annual Meeting programme, kept as one file of data.** It holds the meeting's days, session types, sections and registration types, every scheduled session with its time, room, speakers and description, every published presentation with its presenters, time and abstract, and the exhibitors' names.
   *How:* code alone: a one-off script turned the meeting app's public data into this file, trimming each text to about 120 words and leaving out withdrawn and unscheduled sessions; the programme tests check every session, talk and time in it.
   *File:* `programme/`

3. **The sample programme is read once, typed, and looked up by day, group, session, talk and person.** It gives each day's sessions in order of time, each group's sessions, each session's talks, the time blocks (start times at which two or more sessions begin), every speaker once in order of family name, and the sessions, talks and people a search finds.
   *How:* code alone; the programme tests check each lookup against the data.
   *File:* `programme.ts`

4. **Every word the UI shows sits in one file of English text.** The pages read their words from it through next-intl; only the programme's own titles, names and abstracts come from the programme.
   *How:* code alone; the type check and the crawl show that every word a page asks for is there.
   *File:* `text/`

### The look and the frame

5. **The look: a black band and cyan accent close to the meeting's own site, in the demo's own colours and type.** Tailwind, with the demo's colours and the gold of our version.
   *How:* code alone; checked by eye against the meeting's site in the crawl's screenshots.
   *File:* `theme.css`

6. **Every page sits in one frame: the black band with the demo's name and the switch, the side menu, and the footer.** The band shows the demo's mark and name, the meeting's name, city and dates, and the switch between their site and our version; our version adds a line under it saying that changes are outlined in gold. The side menu, which a button opens on phones, holds a search box, Home, each day, every way of browsing, Participants, Exhibitors, General Information, Registration, My Schedule and Search. The footer says the demo is built from public information and is not the society's.
   *How:* code alone; the layout counts with this file, and the crawl opens every link and presses every button.
   *File:* `frame.tsx`

### The pages

7. **Home welcomes the visitor and offers every way into the programme.** A short welcome in the demo's own words, a button for each day, and a tile for each way of browsing and each other page the menu offers.
   *How:* code alone; the home page counts with this file.
   *File:* `home.tsx`

8. **Browse by Day lists each day's sessions by start time, one row per session, as every list of sessions does.** A day's page has a tab for each day and its sessions under their start times; each row shows the session's time, type, title, room and star.
   *How:* code alone; each day's page counts with this file.
   *File:* `schedule.tsx`

9. **Session types, sections and registration types each list their groups, and each group lists its sessions.** Each list shows its groups with their number of sessions; each group's page lists its sessions by day and time.
   *How:* code alone; the six pages of the three groupings count with this file.
   *File:* `tracks.tsx`

10. **A session page shows when and where the session is, who leads it, what it is about, and each presentation in it.** Its type, title, day and time, room, star, speakers and organisers with their affiliations, description, presentations with their times and presenters, and the sections that highlight it.
    *How:* code alone; the session page counts with this file.
    *File:* `session.tsx`

11. **A presentation page shows the talk's title, presenters, session, time, room and abstract.** A talk with no published abstract says so.
    *How:* code alone; the presentation page counts with this file.
    *File:* `talk.tsx`

12. **Participants lists every speaker and organiser from A to Z, each with the talks and sessions they present.** A letter bar leads to each letter.
    *How:* code alone; the participants page counts with this file.
    *File:* `people.tsx`

13. **Exhibitors lists the organisations with a booth at the meeting.** Each with whether its booth carries branding, and nothing more.
    *How:* code alone; the exhibitors page counts with this file.
    *File:* `exhibitors.tsx`

14. **General Information gives a short note, in the demo's own words, on each topic the meeting's information menu covers.** Name badge, sections, policies, meeting rooms, attendee resources, local emergency resources, land acknowledgement, meeting development, conflict of interest and disclaimers, with a link to the meeting's own site.
    *How:* code alone; Claude wrote the notes in its own words; the information page counts with this file.
    *File:* `info.tsx`

15. **Search finds the sessions, presentations and participants whose words hold every word typed.** The search box in the menu and on the page both lead here.
    *How:* code alone; the programme tests check the search; the search page counts with this file.
    *File:* `search.tsx`

16. **My Schedule keeps the sessions a visitor stars, in this browser only, and our version adds picks for each time block.** Every session row and page has a star; My Schedule lists the starred sessions by day, and in our version a gold box for each time block.
    *How:* code alone: the browser's own storage keeps the stars; the My Schedule page counts with this file.
    *File:* `my-schedule.tsx`

### Our version

17. **Our version adds five gold boxes where the matching API's results will show.** The switch's state is kept in the browser; each box has a small gold label saying what changed and, until the conference API is connected, the one line that matches appear there once it is. The boxes sit on the presentation page (related talks), Section Highlight (sections to visit), each day's page (best talks that day), My Schedule (each time block) and the session page (the talk to come for).
    *How:* code alone; the crawl presses the switch on every kind of page and checks that the page changes.
    *File:* `ours.tsx`
