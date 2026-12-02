# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the American Association for the Advancement of Science (AAAS).** It approximates the programme of the AAAS 2027 Annual Meeting (Chicago, 18–20 February 2027) as the society publishes it in its online meeting app: Home, Browse by Day, Browse by Session Type, Section Highlight, Browse by Registration Type, Participants, Exhibitors, General Information, Registration, Search, My Schedule, and a page for each session and each presentation, at phone and computer sizes. It follows the meeting app's general layout, not its exact design.

3. **Its name, Agora 2027 (Demo), says it is a demo, and it has its own simple mark and colours.** It never shows the society's logo, images or long passages of its text; its general information is written in its own words, and the Registration item leads to the society's own registration page.

4. **It carries every scheduled session of the 2027 Annual Meeting, with every presentation the society has published and its public abstract.** Each abstract is trimmed to about its first 120 words, and so is each session's description. A session with no separate presentations, such as a workshop, lecture or event, shows its description instead. Withdrawn and unscheduled sessions are left out, and so are the exhibitors' own descriptions.

5. **A switch in the header flips between their site and our version, which adds five gold boxes where the matching API's results will show.** Each box has a small gold label saying what changed: the related talks on each presentation's page; the sections to visit, ranked for the attendee's abstract, on Section Highlight; the best talks for the attendee on each day's page; up to two sessions for each time block on My Schedule; and the talk to come for on each session's page. Until the conference API is connected, each box says only that matches appear there once it is.

### This UI's further CLAUDE.md files

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each file of the site folder. The files the web framework needs in its own folders each hand over to one file there, and count with it.
