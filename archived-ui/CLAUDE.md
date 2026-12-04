# UIs — rules

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## Components of the UI

2. **The UI has an attendee-facing app.**

3. **A UI has an organiser console, for its conference's staff, where its own CLAUDE.md asks for one.**

4. **A UI has a developer console, for the user's own team, where its own CLAUDE.md asks for one.**

## Demo UIs

5. **Every UI but AMS's is a demo: a front end only, with as little code as possible.** It shows its society's site and our improvements outlined in gold, with no consoles and no sign-in. Every page is wired, with nothing left that a visitor cannot open, and every place that shows abstracts shows them, with abstracts in every session.

6. **Until a demo UI is connected to the backend, it carries its conference's sample programme in its own folder.** The sample holds every session of the edition it copies, each with a few talks, so that every page works; once a tester chooses that UI's test set, the sample also holds exactly those talks, where the tester placed them.
