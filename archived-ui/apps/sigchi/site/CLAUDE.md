# This UI

## What the CLAUDE.md files are
The CLAUDE.md files are the user's specification of the host app: the user's intent, written in plain natural language, by the user or by Claude from what the user has said. They are the highest level of rules: the most fundamental requirements, which must be followed no matter what. The global CLAUDE.md at the repo root holds the rules the whole app follows. Each component (backend, data layer, UIs, matching engines) has its own CLAUDE.md with the user's specification for that component, and so does each UI and each matching engine. Every CLAUDE.md that covers a folder applies to it, together with the global one.

These specifications give general direction, not technical detail: how the app should be structured, what it is for, and the goals each part must meet. They are not a technical specification. Turning them into concrete technical choices is Claude's job, at the lower level.

Everything else is a lower level, written by Claude to carry out these specifications: code, schemas and contracts, tests, configuration, plans and technical docs. When anything at a lower level conflicts with a CLAUDE.md, the CLAUDE.md wins: change the lower level to match it, never the other way round.

## The rule on who writes the rules (from the host app's CLAUDE.md)

1. **Claude writes and changes the rules, always from the user's intent.** Claude may add, change or remove a rule in any of the host app's CLAUDE.md files to carry out what the user wants, without being asked to change that rule. A rule Claude writes says only what the user wants, as faithfully as Claude can tell, and keeps the user's own words wherever the user has given them. What the user says always wins: the user can change or overrule any rule at any time. Every change is reported in the chat (the rule to report every CLAUDE.md change in the chat). The CLAUDE.md files hold only rules: never status, progress, notes or the names of current implementations, apart from the one file and the how that each rule in a lowest-level CLAUDE.md names.

## The user's specification of this UI's site

### The programme

2. **The sample programme holds CHI 2026's extended program, as CHI published it.** Every keynote, panel, workshop and meet-up of CHI 2026 is one session, with its title, type, day, start and end; each holds one content item with its title, its organisers or speakers and their affiliations, its start, and its published description or abstract, trimmed to about 120 words. Rooms were not published, so none is given. The folder's note names this rule.
   *How:* Claude gathers the CHI 2026 website's public pages on workshops, meet-ups, panels, keynotes and the schedule at a glance, and a script Claude wrote turns them into the programme, dropping every email address; code checks it in the tests: every session has an item, ids are unique, every item's session exists, every time falls on a conference day inside its session, at least 60 items have abstracts over four types, and no email address is anywhere.
   *File:* `programme/`

3. **The programme is read once, and handed out as typed days, session types, sessions, talks and people.** It gives the conference, its days, its session types, its sessions in time order, its content items, the sessions of a day or a type, the items of a session, everyone named on an item with their items, what My Schedule needs to show an item, and a search over sessions, items and people by every word of a query, ignoring case.
   *How:* code alone: it reads the sample programme once and derives every list from it; the tests check each answer against the programme.
   *File:* `programme.ts`

4. **Every word the demo shows is kept in one English text file.** Every heading, label, button and message is read from it through next-intl; only the programme's own titles, names and abstracts come from the programme. The folder's note names this rule.
   *How:* Claude writes the text; code reads it through next-intl, and the type check and the crawl of every page show that no key is missing.
   *File:* `text/`

### Look and frame

5. **The demo looks like SIGCHI's programme app, in its own colours and type.** A dark navy side menu, a pale grey page, white cards with thin borders, a blue accent, and one colour for each session type, close to SIGCHI's app but its own.
   *How:* code alone: Tailwind's theme holds the colours and type; Claude compares the screenshots with SIGCHI's app.
   *File:* `theme.css`

6. **Every page sits in one frame: a side menu, a header with the version switch, and a footer.** On a computer the side menu shows the demo's name and mark, the conference, and Home, Program, Session types, People, Search and My Schedule, marking the page open; on a phone the same menu opens from the top bar. The header says times are conference time and holds the switch between Their site and Our version, which shows which is on and remembers the choice on the visitor's device. The footer says the demo is not made by ACM or SIGCHI.
   *How:* code alone: the choice is kept in the browser's storage and read the same way by every gold box; the crawl clicks the switch on every kind of page and checks that the page changes.
   *File:* `frame.tsx`

### Pages

7. **Home introduces the conference and leads to every part of the program; a missing page leads back to it.** Home gives the conference's name, place and dates, says which part of the program the demo carries, and links to the program, session types, people, search and My Schedule, to each day with its number of sessions, and to each session type with its number of sessions. An address with no page says so and links back home.
   *How:* code alone, from the programme; the crawl visits every link on it.
   *File:* `home.tsx`

8. **The program shows each day's sessions by time, each session as a card.** Tabs open each conference day, the first day by default; the day's sessions are grouped by their time, and each card shows the session's type, title, time, room when known and number of items, and opens the session. In our version, the day's gold box sits under the tabs.
   *How:* code alone, from the programme; the crawl visits every day and card.
   *File:* `schedule.tsx`

9. **Session types list the kinds of session, and each type opens all of its sessions.** The list shows each type with its number of sessions; a type's page lists all of its sessions by day, as cards. In our version, the gold box ranking the types sits above the list.
   *How:* code alone, from the programme; the crawl visits every type.
   *File:* `tracks.tsx`

10. **A session page shows the session's type, time and every item in it, with abstracts.** It shows the session's day, which links to that day of the program, its type, title, time and room or that the room is to be announced, then each of its items with its authors and abstract and a button to add it to My Schedule. In our version, the gold box for the item to come for sits above the items.
   *How:* code alone, from the programme; the crawl visits every session and clicks its buttons.
   *File:* `session.tsx`

11. **A content item is shown with its authors, abstract and session, on its own page and as a card wherever it is listed.** Its page shows its type, title, every author with their affiliation, its abstract, the session it is in with its day and time, and a button to add it to My Schedule; in our version, the gold box of related content sits below. Its card shows its type, title, authors, the same button and, where asked, its abstract.
   *How:* code alone, from the programme; the crawl visits every item and clicks its button.
   *File:* `talk.tsx`

12. **People lists everyone named in the program, by letter, with their items.** Letters at the top jump to each letter; each person shows their name, affiliation and links to their items.
   *How:* code alone, from the people the programme gathers; the crawl follows every link.
   *File:* `people.tsx`

13. **Search finds sessions, content and people by any words.** A search box sends the words in the address; the results show the matching sessions as cards, the matching items as cards, and the matching people with links to their items, or say that nothing matched.
   *How:* code alone: the programme's search finds every session, item and person holding every word, and the tests check it.
   *File:* `search.tsx`

14. **My Schedule keeps the items a visitor adds, on their own device.** Every item's button adds it to My Schedule or takes it out, and says which. My Schedule lists the saved items by day and time, each linking to its page with a button to remove it, or says the schedule is empty. In our version, the gold box for each time block sits at the top.
   *How:* code alone: the saved items are kept in the browser's storage, so nothing leaves the visitor's device; the crawl clicks every button and checks that the page changes.
   *File:* `my-schedule.tsx`

### Our version

15. **Our version adds five gold boxes where the matching API's results will show.** Each box is a gold outline with a small gold label saying what changed: related content, session types ranked for you, best for you this day, two sessions for each time block, and the item to come for. Each shows only in our version, and until the conference API is connected each holds one line saying that matches appear there once it is connected.
   *How:* code alone: each box reads the version switch and shows nothing on their site; it never makes up a match.
   *File:* `ours.tsx`
