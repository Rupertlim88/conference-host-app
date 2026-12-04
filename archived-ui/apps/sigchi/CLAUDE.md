# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for ACM SIGCHI: it approximates the SIGCHI Programs web app as it shows CHI 2026, the ACM CHI Conference on Human Factors in Computing Systems, held in Barcelona on 13–17 April 2026.** It follows that app's layout idea, a dark side menu with Home, Program, People and My Schedule, day tabs, session cards marked by type, and session and content pages, at phone and computer sizes, as the UI rules on demo UIs ask: a front end only, with every page wired and abstracts in every session. CHI 2026 is the edition copied because CHI 2027's program is not yet public.

3. **Its name, Program Compass (Demo), says it is a demo, and it has its own simple logo mark.** It never shows SIGCHI's or ACM's logo, images or long copied text; its colours and words are its own, close to SIGCHI's app but never a copy.

4. **It carries a coherent slice of CHI 2026: the whole extended program of keynotes, panels, workshops and meet-ups, each with its day, time and published organisers or speakers.** CHI 2026 is heavily multi-track, with some 1,700 papers, so the slice is whole tracks: every keynote, panel, workshop and meet-up CHI published, and none of the paper sessions. As in SIGCHI's app, each of them is a session holding its one content item.

5. **Every content item shows the abstract CHI published for it, trimmed to about its first 120 words.** For workshops, panels and meet-ups the abstract is the description CHI published; for keynotes, the keynote's abstract. It never shows email addresses or any personal data beyond the names and affiliations CHI published.

6. **Our version adds five gold boxes, one for each kind of match, each placed where it fits SIGCHI's app best.** A switch in the header flips between Their site and Our version. Our version adds, on each content page, the content related to it; on the session types, which types to visit, ranked for the attendee's abstract; on each day of the program, the best items for the attendee that day; on My Schedule, up to two recommended sessions for each time block; and on each session page, the item to come for. Each box has a small gold label saying what changed. Until the conference API is connected, each box shows one line saying that matches appear there once it is connected, and never made-up matches.

### This UI's further CLAUDE.md files

7. **This UI's code sits in one folder, site, with its own CLAUDE.md.** The site folder's CLAUDE.md holds one rule for each of its files. The files the web framework needs in its own folders each hand over to one file in the site folder, and count with that file.
