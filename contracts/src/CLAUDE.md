# The host app's contract — rules

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of the forms that pass between the host app's parts

2. **The attendee app and the backend pass the programme in fixed forms.** Ids are 1–64 letters, digits, dots,
   underscores or hyphens. Search takes 2–100 characters; a note at most 5,000; no text sent in may hold a NUL
   character. Only the programmes AMS's menu opens by name, Program Highlights' lists and the two pages of names can be
   asked for. The meeting, days, tracks, sessions, talks, people, search results, schedule, notes, the signed-in guest,
   related talks, highlight lists, pages of names and the view around the demo's fixed abstract each have fixed forms:
   a short form for lists and a full one where a page shows more. The view around the abstract carries the conferences
   the abstract sits in, and the matching API's pools around it by kind: each other conference by its track id,
   each day by its date, each time block by its start instant and each session by its id, each pool holding at least
   one match, with the conferences of each match's talk. With a test set's layout, it also carries the sessions the
   layout places the talks in, each at its start there, with its talks.
   *How:* code alone: zod schemas, with types inferred from them.
   *File:* `programme.ts`

3. **The organiser console's lists and edits have fixed forms and limits.** Pages of 50, page numbers 1–10,000,
   searches up to 100 characters, a paper's status filter and change kind, the lists of papers and sessions, a paper's
   move to another session, the session change (a date and 24-hour clocks, each of which may be left empty, and a room
   up to 200 characters), the changes and the reset's result.
   *How:* code alone: zod schemas.
   *File:* `organiser.ts`

4. **A send and the developer console's checks have fixed forms.** A send run's state and counts, the connection
   test's outcome and HTTP status, the API status the developer console shows, and the talk the demo is fixed to.
   *How:* code alone: zod schemas.
   *File:* `sending.ts`

5. **The tester's three requests have fixed forms.** The programme map, the test set and the report on each abstract
   tested have one form each, checked where they enter and leave; AMS ids are strings, times are the meeting's clock
   to the minute, and the report passes on each verdict exactly as the matching API gave it, each a connection in the
   conference API's form, which the report's form names field by field. Each form is the one the tester decides (the
   host app's rule that the true form of what the tester and the host app exchange is what the tester decides). A test set may carry a
   layout of where our versions place its talks, in the programme map's shapes, all three together; it must agree
   with itself and place only the talks the test set holds: no talk in two sessions, no session or conference listed
   twice, every session in a time block named in the layout, and in exactly the one that starts when it does. How
   many talks each place shows visitors is fixed in one place, which the pages and the report both read.
   *How:* code alone: one schema for each form, the verdict's taken from the host app's copy of the conference API's
   contract.
   *File:* `tester.ts`

6. **The tester's forms are published as JSON Schema too, made from the same forms and never edited by hand.** The
   programme map, the test set, the reply to a test set and the report on each abstract tested each have a JSON Schema
   file, so that a program in any language can check them against the host app's own forms. A command writes the
   files from the forms, and a check fails whenever a file differs from what the forms give.
   *How:* code alone: zod's own conversion to JSON Schema, run by a command, and a test that compares each file with it.
   *File:* `json-schema/`

7. **The matches graph's two requests have fixed forms.** Asking for the graph of an abstract to choose from names
   the conference, or none for the meeting's, and the abstract, or none for the first, which for the meeting's is the
   demo's fixed abstract; pasting an abstract names the conference, or none for the
   meeting's, and sends a title, which may be left out, and a text, within the limits the conference API's
   contract sets for them. The answer for an abstract of the test set names the conferences the graph can show, each
   with its id and name, the first being the meeting's, and the abstracts to choose from, and is the graph, the
   matching API still judging, or the API unable to answer, or else says the demo holds no abstract at all; the answer
   for a pasted abstract is the graph, the API still judging the paper found, the API unable to answer, or that the
   text is none of the conference's papers. The graph holds the abstract, with its id and title, how many talks it was
   matched against, and each match best first, with its title, its abstract, its field, its score, what it shares
   with the abstract, and why the two meet, in the API's two descriptions, one from each side.
   *How:* code alone: zod schemas, with types inferred from them; the pasted abstract's limits taken from the host
   app's copy of the conference API's contract.
   *File:* `graph.ts`

8. **The site's pages and its matches have fixed forms.** Each of the five pages has one form, holding the programme
   as the page shows it, with every time on the meeting's clock to the minute and AMS's ids as strings, and the
   matches it marks, each with what it shares with your talk and why the two meet, in the API's words, within the
   conference API's limits for them. A page names its conference, session or talk by AMS's id, and a day by its date.
   A paste is text of at most four million characters, and may name the talk its matches are for; asking the API
   names a talk. What the matches are, how and when they came, and what pasting or asking answered, saved or
   refused with the reason, each have one form.
   *How:* code alone: zod schemas, with types inferred from them; the limits of what the API wrote taken from the host
   app's copy of the conference API's contract.
   *File:* `site.ts`
