# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The data

2. **The programme module reads the sample programme and gives typed days, topics, sessions, talks and other events.** It types the sample's conference, topics, sessions, talks and other events; gives each day's whole agenda in time order, each day's and each topic's sessions, each session's talks and the meeting's time blocks; finds sessions and talks by every word of a query; and lists every presenter once, with their talks.
   *How:* code alone: it reads the sample once, when the site is built; its tests check that every session has a talk, that ids are unique, that every talk's session and every session's topics exist, that every session, talk and event falls on a day of the meeting, that each day's agenda is in time order and holds all its sessions, and that the sample has at least 60 talks across at least four topics.
   *File:* `programme.ts`

3. **The sample programme is AAHKS 2026's published schedule, with every talk of its sessions and symposia.** It holds the meeting's days, its topics, its scientific sessions, symposia and award papers with their day, time, room, moderators and description, every talk in them with its paper number, title, presenter, city, authors, time and abstract, and every other row of the schedule, the industry symposia marked as such.
   *How:* code and Claude: scripts Claude wrote read the society's public schedule and final program and write the sample; Claude read by hand the few rows where the schedule's columns run together, chose the topics from the session names, and checked the counts and a sample of rows against both documents; the programme module's tests check the result.
   *File:* `programme/`

4. **Every word the UI shows is in its English text file.** Menus, headings, labels, buttons, the gold boxes' labels and the footer all come from it, through next-intl; only the programme's own titles and names come from the sample.
   *How:* code alone: next-intl reads it for every page and fails the page on a missing word; the crawl visits every page.
   *File:* `text/`

### The look and the frame

5. **The theme gives the demo a look close to the society's meeting site, in its own colours and type.** A white menu bar, a deep navy band, warm gold buttons, a teal row of tiles and pale blue table heads, in plain Tailwind, with a gold for our version.
   *How:* code and Claude: Tailwind builds it; Claude compared the crawl's screenshots with the society's site.
   *File:* `theme.css`

6. **The frame gives every page the menu bar, the footer and the Their site / Our version switch.** The menu bar holds the demo's name and mark, a link to every kind of page, a search box and the switch, and folds into a menu on a phone; the footer says the site is a demo and links to the society's own schedule; it also shows the page for an address that leads nowhere.
   *How:* code alone: it reads the visitor's last choice of version from a cookie; the crawl opens every page from the home page and fails on any link that leads nowhere.
   *File:* `frame.tsx`

### The pages

7. **The home page greets the visitor with the meeting's banner, its gold buttons and a tile for each day.** The banner names the meeting, its dates and place; the gold buttons lead to the daily schedule, the topics, the papers, the presenters and My Schedule; each day's tile leads to its schedule.
   *How:* code alone: the crawl opens it and every page it links to.
   *File:* `home.tsx`

8. **The daily schedule lists each day's sessions, talks and other events in one table, with a button for each day.** Each day's table has the site's three columns, time, session or topic, and location or presenter; each session is linked, with its talks beneath it and a bookmark, and the industry symposia follow in a table of their own; it also gives the other pages the banner, the breadcrumbs, the table and the meeting's clock.
   *How:* code alone: the crawl opens every day's schedule and every session and talk it lists.
   *File:* `schedule.tsx`

9. **The topics pages list the meeting's topics, and every session on each topic.** The topics page lists every topic with its number of sessions; each topic's page lists its sessions in the site's table.
   *How:* code alone: the crawl opens every topic's page.
   *File:* `topics.tsx`

10. **The session page shows a session's day, time, room, moderators, topics and description, and lists its talks.** Each talk is listed with its time, paper number, title, presenter and city, linked to its page, and the session has a bookmark.
   *How:* code alone: the crawl opens every session and every talk it lists.
   *File:* `session.tsx`

11. **The talk page shows one paper or lecture: its session, time, presenter, authors and abstract.** It shows the paper number and title, the session, day, time and room, the presenter and their city, the authors, and the abstract, or the symposium's description for a talk that has no abstract.
   *How:* code alone: the crawl opens every talk it reaches and checks each page has content.
   *File:* `talk.tsx`

12. **The search page finds sessions and papers by a word of their title, a presenter or a paper number.** With no query, it says what to type and lists the topics to browse; with one, it lists the matching talks and sessions.
   *How:* code alone: the programme module's tests check the search; the crawl presses the search button.
   *File:* `search.tsx`

13. **The presenters page lists everyone who presents a talk in the sample, with their city and talks.** Presenters are listed by name, with links to their talks.
   *How:* code alone: the programme module's tests check each presenter is listed once; the crawl opens the page.
   *File:* `people.tsx`

14. **My Schedule keeps the sessions a visitor saves in their own browser and lists them by time block.** A bookmark on every session row and session page saves the session or takes it off; My Schedule lists every time block of each day with the sessions saved in it.
   *How:* code alone: the saved sessions stay in the visitor's browser only; the crawl presses each bookmark and checks the page changes.
   *File:* `my-schedule.tsx`

### Our version

15. **Our version adds a gold-outlined box in each of five places, and a switch in the header shows or hides them.** Each box has a small gold label saying what changed, and, until the conference API is connected, one line saying matches appear there once it is; the five places are the related talks, the topics to visit, the best talks of the day, the picks for each time block and the talk to come for in each session.
   *How:* code alone: the switch keeps the visitor's choice in a cookie; the crawl presses the switch on every kind of page and checks the page changes.
   *File:* `ours.tsx`
