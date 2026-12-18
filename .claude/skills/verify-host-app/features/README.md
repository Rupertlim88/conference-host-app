# Host app verification map

This folder lists the user-facing features of the host app, the site and the tester's requests, and how to prove each one in the running app. Read this index, then use the matching feature file as the recipe.

## Baseline preconditions

- `verify.sh launch S` printed `READY`, and `verify.sh doctor S` printed only `ok:` lines.
- `L` below stands for `npx tsx .claude/skills/verify-host-app/scripts/look.mts`.

## Driving conventions

- Use ARIA roles and accessible names, as the recipes do. Never select by CSS class or position.
- Use the fixed records below. Their ids and times come from AMS's 2027 programme.
  - The demo carries a sample until a test set arrives: every conference and session, with five talks with an abstract from each.
  - AMS talk `498388` is Core Science Keynote 10.1, the demo's default abstract. Every sample holds it, so the local API answers for it. Locally the placeholder engine matches every talk with the next three.
  - AMS talk `1` does not exist.
- Run each recipe on the phone first, then again with `--computer` when the feature's layout differs between the two.

## Proof and skip reporting

- End every action with `--expect` on its result.
- Report each look's command and the two files it saved.
- If a recipe cannot run, report the command, its output, and the unmet precondition. Never report a feature as verified through a different entry point.

## Feature entry contract

Each feature file has an H1 title and one paragraph on what the user sees, then four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with look.mts`, and `Gotchas`.

## Features

- [The site](./site.md): the site's own sign-in page, the five pages with your talk's matches marked, the matches page where an owner pastes or asks for the matches, and signing out.
- [The tester's requests](./tester.md): the programme map, a test set that sets what the demo holds, and the report on each abstract tested, behind a secret token.
