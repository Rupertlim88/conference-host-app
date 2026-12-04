# Host app verification map

This folder lists the user-facing features of the host app, the matches graph and the tester's requests, and how to prove each one in the running app. Read this index, then use the matching feature file as the recipe.

## Baseline preconditions

- `verify.sh launch S` printed `READY`, and `verify.sh doctor S` printed only `ok:` lines.
- `L` below stands for `npx tsx .claude/skills/verify-host-app/scripts/look.mts`.

## Driving conventions

- Use ARIA roles and accessible names, as the recipes do. Never select by CSS class or position.
- Use the fixed records below. Their ids and times come from AMS's 2027 programme.
  - The demo carries a sample until a test set arrives: every conference and session, with five talks with an abstract from each.
  - AMS talk `493803` is J1.2, in joint session `77102`. Locally the placeholder engine matches every talk with the next three.
- Run each recipe on the phone first, then again with `--computer` when the feature's layout differs between the two.

## Proof and skip reporting

- End every action with `--expect` on its result.
- Report each look's command and the two files it saved.
- If a recipe cannot run, report the command, its output, and the unmet precondition. Never report a feature as verified through a different entry point.

## Feature entry contract

Each feature file has an H1 title and one paragraph on what the user sees, then four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with look.mts`, and `Gotchas`.

## Features

- [The matches graph](./graph.md): the graph's own sign-in page at the demo address, then one abstract's matches in 3D, from the test set or pasted in. No UI page is served.
- [The tester's requests](./tester.md): the programme map, a test set that sets what the demo holds, and the report on each abstract tested, behind a secret token.
