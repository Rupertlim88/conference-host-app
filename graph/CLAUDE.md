# Matches graph — rules

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of the matches graph

The matches graph draws the matching API's matches for one abstract, for any conference it can show: an abstract of
the tester's test set, or a paper's abstract pasted in. It is the host app's front end: one page, with a sign-in page
of its own, served at the demo address by the graph's own small web app, which hands every request it answers to the
host app's backend and answers nothing else. In the browser the page asks the backend for the matches, and the page
uses none of the host app's code. It looks clean and professional, since it is shown to professional societies, in the
look the user chose.

### Asking the host app

2. **The page asks the host app for the matches, and asks again while the matching API judges.** For an abstract of
   the test set, it asks for the graph of that abstract; for a pasted abstract, it sends the conference, the title
   and the text in the body of the request, never in its address. While the matching API is still judging, it asks again with the same
   request every 30 seconds, as the conference API's contract asks, and stops once the person has moved on to
   something else. Each answer is checked for its form before it is used; a lapsed sign-in, a refusal or an answer
   that is not one is reported as such, never drawn.
   *How:* code alone, in the browser: `fetch` to the host app's own tRPC requests, which the graph's app hands to the
   backend, on the page's own address.
   *File:* `ask.mjs`

### Drawing it

3. **The abstract sits in the middle of the picture, and each match around it, the best nearest.** The matches are
   spread evenly over a sphere round the abstract, along a spiral in their order, each farther out the lower its
   score among them, so every match has a place of its own in space.
   *How:* code alone.
   *File:* `layout.mjs`

4. **Dragging turns the picture, and a tap flies into a talk and opens its abstract.** The picture turns slowly by
   itself until touched, and dragging turns it. Choosing a match, on the picture or among the panel's buttons, turns
   and zooms the camera to frame it beside the abstract, fades every other talk to a tenth, and fills the panel with
   its field, what it shares with the abstract in words, its score, its title, its abstract, why the two meet in the
   matching API's words, and the other matches as buttons. Why the two meet is the API's two descriptions,
   one from each talk's side. Choosing the abstract, or
   empty space, goes back to the abstract, with its own abstract and its matches as buttons. Live counts in the corner
   say how many matches, talks and matches in another field there are, and which match is in view. While the matching
   API is judging, the abstract waits alone at the centre, pulsing, and the panel says the API is judging it and for
   how long. A new graph replaces the one shown, starting from its abstract, and the legend shows the links its
   matches can have. Text in the panel is always set as text, never as markup.
   *How:* code alone, in the browser, drawn on a canvas: the abstract a pale-gold star, each match a glowing node,
   blue for the same field and amber for another, on a glowing trail with small particles moving along it, the
   trail's style saying what the two share.
   *File:* `viewer.mjs`

### Choosing what it shows

5. **The header chooses what the graph shows: the conference, and an abstract of the test set or a paper's abstract pasted in.**
   A list chooses the conference among those the host app says the graph can show, the meeting's first; the
   meeting's offers both ways, and so does any other with abstracts of its own to choose from, opening straight on
   the first of them; any other offers only pasting. A segmented control switches between the two. From
   the test set, a list offers the test set's abstracts tested, the demo's fixed abstract first, or another
   conference's own abstracts, and choosing one draws its matches. Pasting, the panel holds a form for a title, which may be left out, and an abstract, within the
   conference API's limits, with any control character, such as one copied from a PDF, made a space; sending it with
   the chosen conference shows the waiting state, counting the time since it was sent, until the matches are drawn,
   or shows that the text is none of the conference's papers, with a way to edit it, or that the API could not
   answer, with a way to try again. An abstract of the test set that the API is still judging waits the same way. The page opens on the
   demo's fixed abstract, or on the abstract its address names, and the address follows the abstract chosen.
   *How:* code alone, in the browser: it asks the host app (the graph's rule on asking the host app) and hands each
   graph, wait and message to the picture.
   *File:* `choose.mjs`

### The page

6. **The graph is one page, which loads nothing from elsewhere but its fonts, and asks only the host app that serves it.**
   A header bar holds the title, a "Public data only" badge, the conference list, the control that chooses what the
   graph shows, the abstract's title and a legend of the fields and the links. The 3D scene fills the rest of the window, with live
   counts in its corner and no labels on the picture, and a side panel 300 pixels wide on the right holds the details
   of whatever is chosen; on screens narrower than 700 pixels the panel moves underneath the scene. It has one dark
   theme, IBM Plex Sans and Mono from Google Fonts with the device's own fonts behind them, numbers in fixed-width
   digits, and flat controls whose keyboard focus shows a blue outline. It carries no data of its own: everything it
   shows comes from the host app. Screen readers get the matches as a list that is not shown, saying how many matches
   there are among how many talks, or that there are none, and are told when the matching API is judging.
   *How:* code alone: one HTML page with its drawing inline, built by a tool into one string, which the graph's app
   serves at the demo address to signed-in guests.
   *File:* `page.mjs`

7. **A visitor who has not signed in gets the graph's own sign-in page, in the graph's look.** It shows the
   graph's title and "Public data only" badge, says that anyone with a Google account may sign in, and offers
   Google sign-in, which comes back to the graph. A sign-in that did not finish, or one that cannot start, is said
   in words. Like the graph, it loads nothing from elsewhere but its fonts, and shows nothing of any UI.
   *How:* code alone: one HTML page, built by a tool into one string beside the graph's; in the browser, it asks the
   host app's sign-in to start Google sign-in and goes where the answer says.
   *File:* `sign-in.mjs`

### Serving it

8. **Every answer the graph's app gives carries the security headers.** It tells the browser not to guess what kind
   of file it got, not to send the page's full address to other sites, never to show the page inside another site, and
   to reach the demo only over HTTPS. The graph's app answers nothing it does not add them to.
   *How:* code alone: the web framework's settings add the headers to every path the app answers, and the hosting
   tests read them back from the built app.
   *File:* `next.config.mjs`
