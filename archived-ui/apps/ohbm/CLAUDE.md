# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the Organization for Human Brain Mapping (OHBM).** It approximates the programme pages of the OHBM Annual Meeting, as the UI rules on demo UIs ask: a front end only, with every page wired, and our improvements outlined in gold. It copies the most recent edition with a public programme, the OHBM 2026 Annual Meeting (Bordeaux, 14–18 June 2026), from the society's public Schedule at a Glance, because the 2027 programme is not yet public.

3. **Its name, Neuromap 2026 Planner (Demo), says it is a demo.** Its mark and look are its own, close to the society's site but never a copy: it never shows the society's logo, images or long copied text.

4. **It shows only what the society published on its own public pages, and never invents a talk, speaker or abstract.** It carries every session of the 2026 schedule, with its type, time and room, and the keynote and Talairach lectures with their speakers. Where the society published a session's speakers and description only in documents outside its own pages, the session page says so.

5. **Our version adds the five gold boxes where they fit the society's site best.** Related talks on each talk page; session types ranked for the attendee's abstract on the list of session types; the best talks for the attendee on each day of the schedule at a glance; up to two recommended sessions for each time block on My schedule; and the talk to come for on each session page.

### This UI's further CLAUDE.md files

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each of the site's files. The files the web framework needs in its own folders, such as its pages, each hand over to one of the site's files and count with it.
