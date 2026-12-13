# AMS 2027 demo: the final page designs

These are the pages chosen for a demo app for the American Meteorological Society's 2027 Annual Meeting. Each one shows how the conference API's matches could appear inside a society's own conference app. The pages are built only once every one has been designed.

Each page has two files:

- a picture (`.png`), to look at;
- its source (`.dc.html`), the design canvas board it was drawn on. Its styles are plain CSS, so the build can reuse them exactly.

The pages were designed on a private design canvas on claude.ai. That canvas also keeps the designs that were tried and not chosen.

The conference and talk details come from AMS's published 2027 programme. The matches, the attendee's own talk and the wording that explains each match are examples written for the designs; the built app takes its matches from the conference API.

## Pages

### 1. Conferences and Symposia

AMS's list of conferences, in AMS's own order. A conference that holds a talk matching yours stands out with an orange glow. A white strip under the card names that talk, such as "3:00 PM Floods after the fire", with "Why ›" at its end.

Tapping the plus or the strip opens the talk under the card:

- the question both talks ask, as its headline;
- the talk's title, and why it matches yours;
- when and where it is, and how long before or after your own talk;
- "Add to my schedule", and the abstract.

The left screen shows the list; the right one shows a talk opened under Satellite Meteorology.
