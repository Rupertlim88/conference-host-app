# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the American Public Health Association (APHA).** It approximates the online programme of the APHA 2026 Annual Meeting and Expo (San Antonio, 1–4 November 2026), which APHA publishes in the Confex Meeting App, as the UI rules on demo UIs ask: a front end only, with every page wired, abstracts in every session, and our improvements outlined in gold. It follows that app's layout: a header band, a menu of Home, Browse by Day, Browse by Program, Search, Presenters and My Schedule, and a page for each day, program, session and abstract, at phone and computer sizes. The 2027 programme is not yet public, so it copies the 2026 edition.

3. **Its name, PubHealth Planner 2026 (Demo), says it is a demo, and it never copies APHA's own look or words.** Its logo is a plain text mark in its own colours, close to APHA's blue and yellow. It never shows APHA's logo, banner or images, and its words are its own.

4. **It carries a coherent slice of APHA's 2026 programme: twelve whole programs.** APHA's programme holds about 1,300 sessions, so the demo takes every session, on every day, of twelve of APHA's sections: Epidemiology; Alcohol, Tobacco, and Other Drugs; Maternal and Child Health; Mental Health; International Health; Aging & Public Health; Environment; Food and Nutrition; Injury Control and Emergency Health Services; Health Informatics Information Technology; Occupational Health and Safety; and Applied Public Health Statistics. Each session keeps its title, type, time and room, and its first three presentations, or two in a poster session, with their authors and affiliations as published and their abstract text, trimmed to about 120 words when very long. Sessions APHA lists with no presentations and no description, such as business meetings and socials, are left out, so every session shows talks.

5. **Our version puts the five gold boxes where they fit APHA's site.** The talks related to a talk sit on each abstract's page, under the abstract; the programs ranked for the attendee's abstract sit at the top of Browse by Program; the day's best talks for the attendee sit at the top of each day's page; two picks for each time block sit in My Schedule, which in our version shows every time block of each day; and the talk to come for sits on each session's page, above its presentations.

### This UI's further CLAUDE.md files

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** That CLAUDE.md holds one rule for each of the site folder's files. The files the web framework needs in its own folders each hand over to one site file and count with it.
