# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the American Industrial Hygiene Association (AIHA).** It approximates the public programme search AIHA publishes for AIHA Connect, its conference and expo for occupational and environmental health and safety professionals, with its event pages, as the UI rules on demo UIs ask: a front end only, with every page wired, at phone and computer sizes, and our improvements outlined in gold.

3. **Its name says it is a demo.** It is called OEHS Connect Planner (Demo), with a text mark of its own; it never shows AIHA's or AIHA Connect's logo, images or long passages of AIHA's text.

4. **It carries AIHA Connect 2027, the next edition, as far as AIHA has published it.** Houston, 20 to 28 May 2027, with the main conference on 24 to 26 May: every event of AIHA's public programme search, with its presentations; events AIHA adds later join the sample.

5. **Each presentation shows its abstract.** AIHA's event descriptions and research abstracts are public, so each presentation's page shows its abstract, cut to its first 120 words where longer.

6. **The gold boxes go where each kind of match fits AIHA's site best.** Related presentations on each presentation's page; the core competencies to follow, ranked for the attendee's abstract, on the core competencies page; the best events for the attendee on each day's events; up to two picks for each time block on My Schedule; and the presentation to come for on each event's page.

### This UI's further CLAUDE.md files

7. **This UI's code sits in one folder, site, with its own CLAUDE.md.** The site's CLAUDE.md holds one rule for each of its files: the sample programme, the text, the look, the frame, each kind of page and our version. The files the web framework needs in its own folders hand over to one of those files and count with it.
