# Matches graph — rules

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of the matches graph

The matches graph stands apart from the host app's three parts and uses none of their code. It shows a society what
the matching API found for one abstract, without showing a copy of its programme.

### Reading what the API found

2. **The graph reads the report on one abstract, and takes only the matches among the tester's talks.** It takes the
   abstract, how many of the tester's talks it was matched against, and each match the matching API gave, best first,
   with its title, its field (the same as the abstract's or another), what the two talks share (the aim, the technique
   or both), its score and its two descriptions, one from each talk's side. A talk listed twice keeps its best
   listing, and a report that is not one is refused, saying why.
   *How:* code alone: the report's related talks for the abstract, which hold every talk the tester chose, and every
   connection the matching API listed among them.
   *File:* `report.mjs`

### Drawing it

3. **The abstract sits in the middle of the picture, and each match around it, the best nearest.** The matches are
   spread evenly round the abstract, clockwise from the top in their order, each farther out the lower its score
   among them, so every match has a place of its own inside the picture.
   *How:* code alone.
   *File:* `layout.mjs`

4. **The graph is one page that opens anywhere, with nothing from outside.** It draws the abstract, and a dot and a
   line for each match, coloured by field, with the line's style saying what the two talks share; each dot leads to
   the match's details below the picture. It says how many matches there are among how many talks, or that there
   are none. Text from the report is always shown as text, never as markup, and the page loads nothing from anywhere
   else, so a phone opens it even offline.
   *How:* code alone: one HTML page with its drawing inline.
   *File:* `page.mjs`

5. **One command turns a report into the graph page.** It reads a saved report, or asks the host app for its report
   on one abstract with the tester's secret token, and writes the page where it is told. While the matching API is
   still judging, or when the host refuses, it says so and writes nothing.
   *How:* code alone; the token is a setting, never printed.
   *File:* `graph.mjs`
