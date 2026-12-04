# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the Association of Collegiate Schools of Planning (ACSP): it approximates ACSP's online conference agenda as it would show the 62nd ACSP Annual Conference, held in Toronto on 3–5 November 2022.** It follows the layout idea of a conference agenda app, a header band, a row of tabs for Home, Schedule, Tracks, People, Search and My Agenda, day tabs, sessions listed by time block and track, and session and abstract pages, at phone and computer sizes, as the UI rules on demo UIs ask: a front end only, with every page wired and abstracts in every session. ACSP 2022 is the edition copied because it is the latest edition whose full schedule, with every session's day and time, ACSP publishes as an open document, beside its Book of Accepted Abstracts.

3. **Its name, Agenda Atlas (Demo), says it is a demo, and it has its own simple logo mark.** It never shows ACSP's logo, images or long copied text; its colours and words are its own.

4. **It carries ACSP 2022's whole research program: every paper session, pre-organized session and roundtable, each with its day, time and track, and up to three of its presentations.** The special sessions, posters, workshops and social events are left out, so that every session it shows holds presentations with abstracts. Each presentation keeps its abstract number, title and authors with their affiliations as published.

5. **Every presentation shows the abstract ACSP published for it in its Book of Accepted Abstracts, trimmed to about its first 120 words.** A presentation the book does not hold says that no abstract was published. It never shows the email addresses ACSP prints beside each author, or any personal data beyond the names and affiliations ACSP published.

6. **Our version adds five gold boxes, one for each kind of match, each placed where it fits ACSP's agenda best.** A switch in the header flips between Their site and Our version. Our version adds, on each abstract page, the presentations related to it; on the list of tracks, which tracks to visit, ranked for the attendee's abstract; on each day of the schedule, the best presentations for the attendee that day; on My Agenda, up to two recommended sessions for each time block; and on each session page, the presentation to come for. Each box has a small gold label saying what changed. Until the conference API is connected, each box shows one line saying that matches appear there once it is connected, and never made-up matches.

### This UI's further CLAUDE.md files

7. **This UI's code sits in one folder, site, with its own CLAUDE.md.** The site folder's CLAUDE.md holds one rule for each of its files. The files the web framework needs in its own folders each hand over to one file in the site folder, and count with that file.
