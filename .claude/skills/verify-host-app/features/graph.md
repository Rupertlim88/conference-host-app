# The matches graph

The demo address, `/`, is the matches graph. A signed-out visitor gets the graph's own sign-in page there. A signed-in guest gets the graph: the demo's fixed abstract in the middle, as a pale-gold star, and each match the conference API gave around it. The header chooses the conference, AMS's or AAAS's, and whether the graph shows an abstract of the test set or a pasted one.

## Sub-features

- `sign-in`: a signed-out visitor at `/` sees the title, the "Public data only" badge and a **Sign in with Google** button. `/graph` and `/graph?error=1` redirect to `/` and `/?error=1`.
- `test-set`: the list **Abstract of the test set** holds the test set's abstracts tested, or the demo's fixed abstract before a test set arrives. Choosing one draws its matches.
- `paste`: **Paste an abstract** opens a form for a title and an abstract. Sending one of the conference's papers draws that paper's matches. A text that is none of its papers is said to be so.
- `panel`: choosing a match, on the picture or among the panel's buttons, shows its title, its abstract and why the two meet, in the API's words.
- `no-ui`: every other address, such as `/talks/1` or `/organiser`, is not found.

## How to get to it (user POV)

- Open the demo address.

## Driving it with look.mts

Preconditions:

- The baseline preconditions in the index hold.

- **Sign-in page.** `L ams / gate --signed-out --expect "button=Sign in with Google"`. The `.aria.txt` starts with `http://localhost:3001/` and contains `Public data only`.
- **Failed sign-in.** `L ams "/graph?error=1" failed --signed-out`. The `.aria.txt` starts with `http://localhost:3001/?error=1` and says sign-in did not finish.
- **The graph.** `L ams / graph --computer --expect "combobox=Abstract of the test set"`. The `.aria.txt` names the abstract and lists its matches, or says the matching API is judging it.
- **A match.** Add `--click "button=<a match's title>"` and `--expect "heading=<that title>"` to the look above. The panel shows the match's abstract and why the two meet.
- **Paste.** `L ams / paste --computer --click "button=Paste an abstract" --fill "Abstract=<the abstract of one of AMS's held talks>" --click "button=Find matches"`, then `--expect` the abstract's title.
- **No UI.** `curl -s -o /dev/null -w '%{http_code}' http://localhost:3001/talks/493803` prints `404`.

## Gotchas

- Use a held talk's abstract for **Paste**. A text that is not one of the conference's papers is refused, by design.
- The local conference API's matches are placeholders: each talk matches the next three, and says so. Check that matches are drawn and open, not that they are good.
- The page never keeps a pasted text. Do not paste anything into a look that should not be in `.verify/evidence/`, which git ignores.
