# SSE demo UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the Society for the Study of Evolution.** It approximates the online program of Evolution 2026, the joint meeting of SSE, the Society of Systematic Biologists and the American Society of Naturalists, held in person in Cleveland from June 20 to 24, 2026, as the UI rules on demo UIs ask: a front end only, with every page wired and abstracts in every session, and our improvements outlined in gold. It copies the 2026 edition because the 2027 programme is not yet published, and only its in-person program, not its separate virtual days. Its look follows the meeting's online program: a pale banner over a lime band and a steel-blue navigation bar, a row of day tabs, each day's sessions in time blocks under steel-blue bars, and each session's type and room under its title.

3. **Its name, Evolution 2026 (Demo), says it is a demo.** It has its own simple text logo mark, and never uses the meeting's logo, images or long copied text.

4. **It holds every in-person session, with real talks and their abstracts.** Every session of the in-person program is kept, with its type, time and room. Each session that holds talks keeps up to three of them, those with a printed abstract first, with their authors and affiliations and the abstract from the meeting's programme book, trimmed to about 120 words; sessions that hold no talks, such as mixers, breaks and board meetings, say so. It never uses the meeting's attendee directory, or any personal data beyond the authors' names and affiliations as published.

5. **Our version puts its five gold boxes where they fit this site.** The related talks go on each presentation's page; the symposia and session series to visit, ranked for the attendee's abstract, go on the sessions-by-type page; the best talks of the day go at the top of each day's program; up to two sessions for each time block go under the bar of every time block that holds talks; and the talk to come for goes on each session page. Until the conference API is connected, each box says only that matches appear once it is connected.

### This UI's code

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md, at the top of the site folder, is this UI's only further CLAUDE.md: it covers all of the site's code and data, with one rule for each of its files.
