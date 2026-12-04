# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for The American Association of Immunologists (AAI).** It approximates the program pages of IMMUNOLOGY, the AAI annual meeting, as the UI rules on demo UIs ask: a front end only, with every page wired, and our improvements outlined in gold. It copies the most recent edition with a public program, IMMUNOLOGY2026™ (Boston, April 15–19, 2026), because the IMMUNOLOGY2027 program is not yet public.

3. **Its name, ImmunoMeet 2026 Planner (Demo), says it is a demo.** Its mark and look are its own, close to the meeting site but never a copy: it never shows the society's logo, images or long copied text.

4. **It shows each talk's title, speakers and place, never the abstract text, because AAI restricts the reuse of its abstracts.** AAI licenses its meeting abstracts for publication in The Journal of Immunology, so each talk page says where the abstract is published instead.

5. **It shows only what the society published on pages the demo can read, and never invents a talk or speaker.** It carries every coded session of the public Program Guide, with the speakers and talk titles the meeting's own program pages name; where a session's speakers are listed only in the society's meeting planner, the session page says so.

6. **Our version adds the five gold boxes where they fit the meeting site best.** Related talks on each talk page; session types ranked for the attendee's abstract on the list of session types; the best talks for the attendee on each day of the full program; up to two recommended sessions for each time block on My planner; and the talk to come for on each session page.

### This UI's further CLAUDE.md files

7. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each of the site's files. The files the web framework needs in its own folders, such as its pages, each hand over to one of the site's files and count with it.
