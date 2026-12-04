# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the Muscular Dystrophy Association (MDA).** It approximates the website of the 2026 MDA Clinical & Scientific Conference (Orlando, 8–11 March 2026), with its agenda and its Abstract Library, as the UI rules on demo UIs ask: a front end only, with every page wired, abstracts wherever MDA publishes them, and our improvements outlined in gold. It follows that site's layout: a white header with the menu, a purple band that opens each page, the agenda by day, the tracks, a page for each session, the Abstract Library as a search over cards, a page for each abstract with its topic, number and authors in a purple box, the speakers and My Agenda, at phone and computer sizes. The 2027 agenda is only partly public and its abstracts are not yet published, so it copies the 2026 edition.

3. **Its name, NeuroMuscle Meeting Planner 2026 (Demo), says it is a demo, and it never copies MDA's own look or words.** Its logo is a plain text mark in its own colours, close to MDA's purple, amber and mint. It never shows MDA's logo or images, and its words are its own.

4. **It carries the 2026 agenda's sessions, with abstracts from MDA's public Abstract Library.** MDA publishes its agenda only as a document, so the sessions are transcribed from it: every general, scientific, industry, oral abstract and poster session with its time, room, track and speakers, leaving out registration, invitation-only meetings, breaks and the exhibit hall's opening hours. Every oral presentation found in the Abstract Library, and fifteen posters for each poster day, carry their abstract text, trimmed to about 120 words when very long, with the topic, number and author line MDA prints; authors keep the copyright of their abstracts and MDA publishes them openly. A panel with no titled talks shows its chairs and panelists in place of talks.

5. **Our version puts the five gold boxes where they fit MDA's site.** The talks related to a talk sit on each abstract's page, under the abstract; the tracks ranked for the attendee's abstract sit at the top of Tracks; the day's best talks for the attendee sit on each day of the agenda, under its date; two picks for each time block sit in My Agenda, which in our version shows every time block of each day; and the talk to come for sits on each session's page, above its talks.

### This UI's further CLAUDE.md files

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each of the site folder's files. The files the web framework needs in its own folders each hand over to one site file and count with it.
