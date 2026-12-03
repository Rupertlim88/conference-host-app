# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the American Society of Nephrology (ASN).** It approximates the online programme of ASN Kidney Week 2026, its Annual Meeting (Denver, 22–25 October 2026), as ASN publishes it on its own website, as the UI rules on demo UIs ask: a front end only, with every page wired, every session showing its presentations, and our improvements outlined in gold. It follows that site's layout: a dark header band, day tabs, each day's sessions under their start time and session type, the learning pathways, a page for each session with its description, pathways and presentation timeline, a page for each presentation, the faculty, a search and the Agenda Builder, at phone and computer sizes. The 2027 programme is not yet public, so it copies the 2026 edition.

3. **Its name, KidneyMeet 2026 (Demo), says it is a demo, and it never copies ASN's own look or words.** Its logo is a plain text mark in its own colours, close to Kidney Week's dark band, blue and teal. It never shows ASN's logo, photographs or images, and its words are its own.

4. **ASN holds the rights to its abstracts, so the demo shows each abstract's title, authors and place, never its text.** Each presentation chosen from the abstracts shows its abstract number, title, session, day, time, room and authors with their affiliations, with a line saying the abstract is on ASN's own site and a link to ASN's page for it. Invited presentations show their speakers.

5. **It carries every session of the Annual Meeting that lists presentations, with a few presentations each.** Each session keeps its title, type, time, room, description and learning pathways, and its first three presentations, or two in a poster session, as ASN lists them. Sessions ASN lists with no presentations, or whose pages ASN's site refused to serve, are left out.

6. **Our version puts the five gold boxes where they fit ASN's site.** The presentations related to a presentation sit on each presentation's page; the learning pathways ranked for the attendee's abstract sit at the top of Learning Pathways; the day's best presentations for the attendee sit at the top of each day's page, under the day tabs; two picks for each time block sit in the Agenda Builder, which in our version shows every time block of each day; and the presentation to come for sits on each session's page, above its presentations.

### This UI's further CLAUDE.md files

7. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each of the site folder's files. The files the web framework needs in its own folders each hand over to one site file and count with it.
