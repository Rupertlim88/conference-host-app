# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The programme

2. **The sample programme holds ACSP 2022's research program, as ACSP published it.** Every paper session, pre-organized session and roundtable of the 2022 conference programme is one session, with its number and title, its kind, its day, start and end, and its track; each holds up to three of its presentations, preferring those with abstracts, each with its abstract number, title, authors and their affiliations, the session's start, and its abstract from the Book of Accepted Abstracts, trimmed to about 120 words. A roundtable holds itself as its one presentation. The programme gives no rooms, so none is given. The folder's note names this rule.
   *How:* Claude downloads ACSP's 2022 conference programme and 2022 Book of Accepted Abstracts, both public documents; a script Claude wrote reads the programme column by column, takes each session's track from where the book files its presentations, matches presentations to the book by abstract number and roundtables by title, and drops every email address; code checks it in the tests: every session has a presentation, ids are unique, every presentation's session exists, every time falls on a conference day inside its session, at least 60 presentations have abstracts over four tracks, and no email address is anywhere.
   *File:* `programme/`

3. **The programme is read once, and handed out as typed days, tracks, sessions, talks and people.** It gives the conference, its days, its tracks, its sessions in time order, its presentations, the sessions of a day or a track, the presentations of a session, everyone named on a presentation with their presentations, what My Agenda needs to show a presentation, and a search over sessions, presentations and people by every word of a query, ignoring case.
   *How:* code alone: it reads the sample programme once and derives every list from it; the tests check each answer against the programme.
   *File:* `programme.ts`

4. **Every word the demo shows is kept in one English text file.** Every heading, label, button and message is read from it through next-intl; only the programme's own titles, names and abstracts come from the programme. The folder's note names this rule.
   *How:* Claude writes the text; code reads it through next-intl, and the type check and the crawl of every page show that no key is missing.
   *File:* `text/`

### Look and frame

5. **The demo looks like ACSP's conference agenda, in its own colours and type.** A deep blue header band, a white row of tabs, a pale grey page, white rounded panels, a teal accent, and one colour for each kind of session.
   *How:* code alone: Tailwind's theme holds the colours and type; Claude compares the screenshots with the agenda's layout.
   *File:* `theme.css`

6. **Every page sits in one frame: a header band with the version switch, a row of tabs, and a footer.** The band shows the demo's name and mark and the conference, and holds the switch between Their site and Our version, which shows which is on and remembers the choice on the visitor's device. The tabs lead to Home, Schedule, Tracks, People, Search and My Agenda, marking the one open, and scroll sideways on a phone. Each page says its times are Toronto time, and the footer says the demo is not made by ACSP and leaves out email addresses.
   *How:* code alone: the choice is kept in the browser's storage and read the same way by every gold box; the crawl clicks the switch on every kind of page and checks that the page changes.
   *File:* `frame.tsx`

### Pages

7. **Home introduces the conference and leads to every part of the program; a missing page leads back to it.** Home gives the conference's name, place and dates, says which part of the program the demo carries, and links to the schedule, tracks, people, search and My Agenda, to each day with its number of sessions, and to each track with its number of sessions. An address with no page says so and links back home.
   *How:* code alone, from the programme; the crawl visits every link on it.
   *File:* `home.tsx`

8. **The schedule shows each day's sessions by time block, each session as a row.** Tabs open each conference day, the first by default; the day's sessions are grouped by time block, and each row shows the session's kind, number and title, track, time and number of presentations, and opens the session. In our version, the day's gold box sits under the tabs.
   *How:* code alone, from the programme; the crawl visits every day and row.
   *File:* `schedule.tsx`

9. **Tracks list the conference's research tracks, and each track opens all of its sessions.** The list shows each track with its number of sessions; a track's page lists all of its sessions by day, as rows. In our version, the gold box ranking the tracks sits above the list.
   *How:* code alone, from the programme; the crawl visits every track.
   *File:* `tracks.tsx`

10. **A session page shows the session's kind, track, time and every presentation in it, with abstracts.** It shows the session's day, which links to that day of the schedule, its kind, number and title, time, that the programme lists no room, and its track, which links to the track; then each presentation with its abstract number, authors and abstract and a button to add it to My Agenda. In our version, the gold box for the presentation to come for sits above the presentations.
   *How:* code alone, from the programme; the crawl visits every session and clicks its buttons.
   *File:* `session.tsx`

11. **A presentation is shown with its authors, abstract and session, on its own page and as a card wherever it is listed.** Its page shows its abstract number, title, every author with their affiliation, its abstract or that none was published, the session it is in with its track, day and time, and a button to add it to My Agenda; in our version, the gold box of related presentations sits below. Its card shows its abstract number, title, authors, the same button and, where asked, its abstract.
   *How:* code alone, from the programme; the crawl visits every presentation and clicks its button.
   *File:* `talk.tsx`

12. **People lists everyone named in the program, by letter, with their presentations.** Letters at the top jump to each letter; each person shows their name, affiliation and links to their presentations.
   *How:* code alone, from the people the programme gathers; the crawl follows every link.
   *File:* `people.tsx`

13. **Search finds sessions, presentations and people by any words.** A search box sends the words in the address; the results show the matching sessions as rows, the matching presentations as cards, and the matching people with links to their presentations, or say that nothing matched.
   *How:* code alone: the programme's search finds every session, presentation and person holding every word, and the tests check it.
   *File:* `search.tsx`

14. **My Agenda keeps the presentations a visitor adds, on their own device.** Every presentation's button adds it to My Agenda or takes it out, and says which. My Agenda lists the saved presentations by day and time, each linking to its page with a button to remove it, or says the agenda is empty. In our version, the gold box for each time block sits at the top.
   *How:* code alone: the saved presentations are kept in the browser's storage, so nothing leaves the visitor's device; the crawl clicks every button and checks that the page changes.
   *File:* `my-schedule.tsx`

### Our version

15. **Our version adds five gold boxes where the matching API's results will show.** Each box is a gold outline with a small gold label saying what changed: related presentations, tracks ranked for you, best for you this day, two sessions for each time block, and the presentation to come for. Each shows only in our version, and until the conference API is connected each holds one line saying that matches appear there once it is connected.
   *How:* code alone: each box reads the version switch and shows nothing on their site; it never makes up a match.
   *File:* `ours.tsx`
