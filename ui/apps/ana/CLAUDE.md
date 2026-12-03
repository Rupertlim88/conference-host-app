# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the American Neurological Association (ANA).** It approximates the programme pages of ANA2026, the ANA's 151st Annual Meeting (San Diego, 17–20 October 2026), on the meeting's own website, as the UI rules on demo UIs ask: a front end only, with every page wired, every presentation's published description shown, and our improvements outlined in gold. It follows that site's layout: a warm gradient header with the menu and the meeting's name, the Schedule at a Glance by day with day tabs, the tracks, a page for each session with its date, time, room, track, description and presentations, a page for each presentation, the speakers, a search and My Schedule, at phone and computer sizes. The 2027 programme is not yet public, so it copies the 2026 edition.

3. **Its name, NeuroMeet 2026 (Demo), says it is a demo, and it never copies the ANA's own look or words.** Its logo is a plain text mark in its own colours, close to the ANA site's coral, orange and black. It never shows the ANA's logo, banner or images, and its words are its own.

4. **It carries every public session of ANA2026 with all its presentations, and each presentation's published description stands as its abstract.** Each session keeps its title, track, day, time, room and description, and each presentation its title, speakers and the description the ANA publishes for it, trimmed to about 120 words when very long. Invitation-only events, and the poster viewing hours, whose posters the ANA publishes only in a journal this demo cannot reach, are left out; a session with no listed presentations shows its description.

5. **Our version puts the five gold boxes where they fit the ANA's site.** The presentations related to a presentation sit on each presentation's page, under its description; the tracks ranked for the attendee's abstract sit at the top of Tracks; the day's best presentations for the attendee sit at the top of each day of the Schedule at a Glance; two picks for each time block sit in My Schedule, which in our version shows every time block of each day; and the presentation to come for sits on each session's page, above its presentations.

### This UI's further CLAUDE.md files

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each of the site folder's files. The files the web framework needs in its own folders each hand over to one site file and count with it.
