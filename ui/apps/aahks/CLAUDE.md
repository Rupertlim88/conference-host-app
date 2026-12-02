# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification for this UI

### What this UI is

2. **This UI is the demo for the American Association of Hip and Knee Surgeons.** It approximates the public meeting site of the AAHKS Annual Meeting, in its 2026 edition (Grapevine, near Dallas, Texas, 5 to 8 November 2026), the most recent one whose programme is public, with its daily schedule as the heart of the site, as the UI rules on demo UIs ask: a front end only, with every page wired and abstracts in every session, and our improvements outlined in gold.

3. **Its name says it is a demo.** It is called Pivot 2026 (Demo), with its own plain letter mark; it never uses the society's logo or images as its own, and never copies long passages of the society's own wording.

4. **Its sample programme holds the whole published schedule, with every talk of every scientific session and symposium.** Every row of the society's schedule is kept, from registration to receptions, and the industry symposia are listed apart, as the society lists them. The scientific sessions and symposia are the sessions, each with all its talks; the award papers form their own session. Each paper shows its abstract from the society's final program, as its first 120 words when it runs past 150; a symposium talk, which has no abstract, shows its symposium's description. The topics are the subjects the scientific sessions are named for, and each symposium sits under the topics its title names.

5. **Our version puts each gold box where the site would show it.** The related talks sit on each talk page, below the abstract; the topics to visit, ranked for the attendee's abstract, at the top of the topics page; the best talks of the day at the top of each day's schedule; up to two recommended sessions in each time block of My Schedule; and the talk to come for on each session page, above its talks.

### Where the code sits

6. **This UI's code sits in one folder, site, with its own CLAUDE.md.** The site's CLAUDE.md holds one rule for each of the site's files.
