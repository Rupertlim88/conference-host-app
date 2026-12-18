# Site — rules

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of the site

The site shows AMS 2027's published programme in the five pages the user approved, with the conference API's matches
for your talk marked on each. It is the host app's only front end: served at the demo address by the site's own small
web app, which reads everything through the host app's backend and answers nothing else. It looks clean and
professional, since it is shown to professional societies, in the look the user approved.

### Asking the host app

2. **Each page asks the host app's backend as the person signed in, and a visitor who has not signed in is sent to the sign-in page.**
   The page the visitor asked for is kept, so that signing in comes back to it; only a path on the site itself is
   kept. A conference, session, talk or day the backend does not find answers the site's own not-found page.
   *How:* code alone: each page, on the server, looks up the guest from the request's cookies through the backend and
   calls the backend's router as that guest.
   *File:* `views/guest.ts`

### The frame

3. **Every page sits in one frame: the meeting's name, the meeting's clock, signing out, the menu and AMS's credit.**
   The top bar names AMS 2027's 107th Annual Meeting in Denver, says the times are the meeting's clock, MST, and
   offers signing out. The menu holds the pages there are, Conferences and Symposia and the Meeting Calendar, and, for
   an owner, the matches; it sits at the side on a wide screen and opens from the top bar on a narrow one. Every page
   ends with AMS's credit for the programme and says the matches come from the conference API.
   *How:* code alone: one server component that wraps every page; the narrow screen's menu opens without script, and
   signing out is a form the backend answers.
   *File:* `views/shell.tsx`

4. **Times and dates are written as the meeting's clock reads them.** A time is written as 3:00 PM, a day as Thu 14,
   a date as Thursday, January 14, 2027, and a span of days as Sat 9 – Sun 10 Jan; the backend gives every time on the
   meeting's clock, so nothing is converted again in the browser.
   *How:* code alone: pure functions of the backend's dates and clock times.
   *File:* `views/clock.ts`

5. **A session or talk that matches your talk is marked the same way on every page.** It is an orange-edged card
   with an orange dot, and a line under it saying which of its talks match yours and when; opening that line shows
   each matched talk with its number, its title, what it shares with your talk and why the two meet, in the conference
   API's words, linking to the talk's page. Your own talk is marked as yours.
   *How:* code alone: server components; the line opens and closes without script.
   *File:* `views/marks.tsx`

### The five pages

6. **The first page lists the conferences and symposia, and marks those that hold a talk matching yours.** Each
   conference shows its days and how many sessions it holds, and links to its own page; the heading says how many
   conferences match your talk. A conference holding a match shows how many of its talks match, in how many sessions,
   and opens to list those sessions with their time, room and matched talks, each linking to the session's page;
   the conference holding your talk says so. With no matches saved, it says so.
   *How:* code alone: one server component from the backend's form of the page.
   *File:* `views/conferences.tsx`

7. **A conference's page shows its sessions one day at a time, with the days and sessions holding a match marked.**
   Its heading card names the conference and its days, and says how many of its talks match yours, with a link to
   the first; the day chips choose the day, marking those that hold a match. The day's sessions sit in their time
   blocks, each with its number, kind, title, room, how many talks it holds and its chairs, linking to the session's
   page, and breaks as quiet lines.
   *How:* code alone: one server component; the chosen day is in the page's address.
   *File:* `views/conference.tsx`

8. **A session's page shows its time, place, chairs and talks, with the talks that match yours marked.** Its
   heading card names its kind and conference, its title, day, time and room, and which of its talks match yours,
   with a link to them. Each talk shows its number, time, title and presenter, and links to its own page; a poster
   session says when its posters are all up.
   *How:* code alone: one server component.
   *File:* `views/session.tsx`

9. **A talk's page shows its time, place and abstract, and, when it matches yours, why.** It shows the talk's
   number and title, its date, time and room, its abstract, its authors and their affiliations, and links back to
   its session. A talk that matches yours shows your talk's title, what the two share and why they meet, in the
   conference API's words, above the abstract.
   *How:* code alone: one server component.
   *File:* `views/talk.tsx`

10. **The Meeting Calendar shows every session of the meeting one day at a time, the sessions holding a match first.**
    Its heading card says how many talks in how many sessions match yours, and on which days; the day chips each
    count the day's matched talks. The day's all-day sessions fold into one line, and its time blocks each show the
    sessions holding a match first, opening to their matched talks with when they start and why, and with the note
    the backend gives when another session in the block matches too; the block's other sessions fold away under one
    line once there are more than three.
    *How:* code alone: one server component; the chosen day is in the page's address, and every fold opens without
    script.
    *File:* `views/calendar.tsx`

### The matches

11. **On the matches page, an owner pastes the match JSON the conference API printed, or has the host app ask the API for a talk's matches.**
    The page says what the matches are: the talk they are for, how and when they came, and how many of them the
    programme holds. An owner pastes the JSON, and may name the talk it is for, or names a talk and asks the API;
    what was saved, or why nothing was, is said in words, and the pages show the new matches at once. Anyone else is
    told that only the owners can change the matches.
    *How:* code alone: a client component that sends the paste or the talk to the backend's tRPC requests over the
    site's own address, and checks each answer's form before it is shown.
    *File:* `views/matches.tsx`

### Signing in

12. **A visitor who has not signed in gets the site's own sign-in page, in the site's look.** It names the meeting,
    says that anyone with a Google account may sign in and that the programme is AMS's public one, and offers Google
    sign-in, which comes back to the page the visitor asked for. A sign-in that did not finish, or one that cannot
    start, is said in words.
    *How:* code alone: a client component that asks the host app's sign-in to start Google sign-in and goes where the
    answer says.
    *File:* `views/sign-in.tsx`

### The look

13. **The site looks as the user approved it.** A warm light page, navy text and heading cards, white cards, matches
    marked in orange, Plus Jakarta Sans served with the site, with the device's own fonts behind it, and a keyboard
    focus that always shows. Below 960 pixels wide it takes the phone's layout, one column under a top bar; from 960
    pixels, the website's, with the menu at the side and the pages in a centred column.
    *How:* code alone: one style sheet for every page, kept in one folder with the font and its licence, which the
    web framework loads from the repository when the site is built.
    *File:* `look/`

### Serving it

14. **Every answer the site's app gives carries the security headers.** It tells the browser not to guess what kind
    of file it got, not to send the page's full address to other sites, never to show the page inside another site,
    and to reach the site only over HTTPS. The site's app answers nothing it does not add them to.
    *How:* code alone: the web framework's settings add the headers to every path the app answers, and the hosting
    tests read them back from the built app.
    *File:* `next.config.mjs`
