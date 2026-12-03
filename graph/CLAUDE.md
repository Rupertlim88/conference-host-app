# Matches graph — rules

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of the matches graph

The matches graph stands apart from the host app's three parts and uses none of their code. It shows a society what
the matching API found for one abstract, without showing a copy of its programme, and it looks clean and
professional, since it is shown to professional societies, in the look the user chose.

### Reading what the API found

2. **The graph reads the report on one abstract, and takes only the matches among the tester's talks.** It takes the
   abstract, how many of the tester's talks it was matched against, and each match the matching API gave, best first,
   with its title, its field (the same as the abstract's or another), what the two talks share (the aim, the technique
   or both), its score and its two descriptions, one from each talk's side. A talk listed twice keeps its best
   listing, and a report that is not one is refused, saying why.
   *How:* code alone: the report's related talks for the abstract, which hold every talk the tester chose, and every
   connection the matching API listed among them.
   *File:* `report.mjs`

3. **Each talk's title and abstract come from its own file in a folder of the talks' published text.** The folder
   holds one file per talk, named by its id, with its title and abstract. A talk with no file, or an empty abstract,
   has no abstract to open; an id that is not a plain talk id is never read as a path; and a file that is not a
   talk's text is refused, naming it.
   *How:* code alone; the tester keeps such a folder of the meeting's talks.
   *File:* `abstracts.mjs`

### Drawing it

4. **The abstract sits in the middle of the picture, and each match around it, the best nearest.** The matches are
   spread evenly over a sphere round the abstract, along a spiral in their order, each farther out the lower its
   score among them, so every match has a place of its own in space.
   *How:* code alone.
   *File:* `layout.mjs`

5. **Dragging turns the picture, and a tap flies into a talk and opens its abstract.** The picture turns slowly by
   itself until touched, and dragging turns it. Choosing a match, on the picture or among the panel's buttons, turns
   and zooms the camera to frame it beside the abstract, fades every other talk to a tenth, and fills the panel with
   its field, what it shares with the abstract in words, its score, its title, its abstract, why the two meet in the
   matching API's two descriptions, and the other matches as buttons. Choosing the abstract, or empty space, goes
   back to the abstract, with its own abstract and its matches as buttons. Live counts in the corner say how many
   matches, talks and matches in another field there are, and which match is in view. Text in the panel is always
   set as text, never as markup.
   *How:* code alone, in the browser, drawn on a canvas: the abstract a pale-gold star, each match a glowing node,
   blue for the same field and amber for another, on a glowing trail with small particles moving along it, the
   trail's style saying what the two share.
   *File:* `viewer.mjs`

6. **The graph is one page that opens anywhere, with nothing from outside but its fonts.** A header bar holds the
   title, a "Public data only" badge, the abstract's title and a legend of the fields and the links. The 3D scene
   fills the rest of the window, with live counts in its corner and no labels on the picture, and a side panel 300
   pixels wide on the right holds the details of whatever is chosen; on screens narrower than 700 pixels the panel
   moves underneath the scene. It has one dark theme, IBM Plex Sans and Mono from Google Fonts with the device's own
   fonts behind them, numbers in fixed-width digits, and flat controls whose keyboard focus shows a blue outline. It
   carries each talk's title, its abstract when the folder of published text has it, and what the matching API said.
   Screen readers get the matches as a list that is not shown, saying how many matches there are among how many
   talks, or that there are none. Text from the report can never break out of the page or become markup, and the
   page loads nothing from anywhere else but its fonts.
   *How:* code alone: one HTML page, with its data and its drawing inline.
   *File:* `page.mjs`

### Making the page

7. **One command turns a report into the graph page.** It reads a saved report, or asks the host app for its report
   on one abstract with the tester's secret token, takes each talk's abstract from the folder of published text when
   it is given one, and writes the page where it is told. While the matching API is still judging, or when the host
   refuses, it says so and writes nothing.
   *How:* code alone; the token is a setting, never printed.
   *File:* `graph.mjs`
