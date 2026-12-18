import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";

import { CalendarView } from "@/views/calendar";
import { ConferenceView } from "@/views/conference";
import { ConferencesView } from "@/views/conferences";
import { SessionCardView } from "@/views/marks";
import { SessionView } from "@/views/session";
import { Shell } from "@/views/shell";
import { TalkView } from "@/views/talk";

import { calendar, card, conference, conferences, match, noMatches, session, talk } from "./pages";

const html = (node: React.ReactNode) => renderToStaticMarkup(<>{node}</>);
/** The visible words, without tags, spacing collapsed. */
const words = (markup: string) => markup.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("the frame", () => {
  test("names the meeting and its clock, offers signing out, holds the menu and credits AMS", () => {
    const out = html(<Shell owner={false} current="conferences"><p>Body</p></Shell>);
    const text = words(out);
    expect(text).toContain("AMS 2027");
    expect(text).toContain("107th Annual Meeting · Denver");
    expect(text).toContain("MST");
    expect(text).toContain("Sign out");
    expect(out).toContain('href="/"');
    expect(out).toContain('href="/calendar"');
    expect(out).toMatch(/aria-current="page" href="\/"/);
    expect(out).not.toContain('href="/matches"');
    expect(text).toContain("Programme © American Meteorological Society");
    expect(text).toContain("matches come from the conference API");
    expect(text).toContain("Body");
  });

  test("an owner's menu also holds the matches", () => {
    expect(html(<Shell owner current="matches"><p /></Shell>)).toContain('href="/matches"');
  });
});

describe("a session or talk that matches yours", () => {
  test("is an orange-edged card with a line saying which talks match and when, opening to why", () => {
    const out = html(<SessionCardView card={card({ matches: [match] })} />);
    expect(out).toContain('class="card hot"');
    expect(out).toContain('href="/sessions/S3"');
    const text = words(out);
    expect(text).toContain("3:00 PM 874 matches yours");
    expect(text).toContain(match.why);
    expect(text).toContain("Same question");
    expect(out).toContain('href="/talks/P874"');
  });

  test("a session holding your talk is marked as yours, and one with no match is plain", () => {
    expect(words(html(<SessionCardView card={card({ yours: true })} />))).toContain("Your talk");
    expect(html(<SessionCardView card={card()} />)).toContain('class="card"');
  });

  test("a break is a quiet line", () => {
    const out = html(<SessionCardView card={card({ kind: "Break", title: "Coffee Break" })} />);
    expect(out).toContain('class="quiet"');
    expect(out).not.toContain("/sessions/");
  });
});

describe("the conferences and symposia", () => {
  test("lists each conference with its days and sessions, and marks those holding a match", () => {
    const out = html(<ConferencesView page={conferences} />);
    const text = words(out);
    expect(text).toContain("1 conference matches your talk");
    expect(out).toContain('href="/conferences/T1"');
    expect(text).toContain("Mon 11 – Thu 14 Jan · 40 sessions");
    expect(text).toContain("1 talk in 1 session matches yours");
    expect(text).toContain("Your talk is here");
  });

  test("says so when no matches are saved", () => {
    expect(words(html(<ConferencesView page={{ ...conferences, frame: noMatches }} />))).toContain("No matches are saved yet");
  });
});

describe("a conference's page", () => {
  test("shows its heading card, the day chips and the day's sessions in time blocks", () => {
    const out = html(<ConferenceView page={conference} />);
    const text = words(out);
    expect(text).toContain("41st Conference on Hydrology");
    expect(text).toContain("Mon 11 – Thu 14 Jan");
    expect(text).toContain("1 talk matches yours · Thu 14, 3:00 PM");
    expect(out).toContain('href="/talks/P874"');
    expect(out).toContain('href="/conferences/T1?day=2027-01-11"');
    expect(out).toMatch(/class="chip now hot"[^>]*aria-current="page"|aria-current="page"[^>]*class="chip now hot"/);
    expect(text).toContain("Thursday, January 14, 2027");
    expect(text).toContain("3:00 – 4:30 PM");
    expect(text).toContain("Coffee Break");
    expect(text).toContain("Hall A · 5 talks · Alka Tiwari and co-chairs");
    expect(text).toContain("Kelly M. Mahoney");
    expect(out).toContain('href="/sessions/S4"');
  });
});

describe("a session's page", () => {
  test("shows its time, place, chairs and talks, with the talks that match yours marked", () => {
    const out = html(<SessionView page={session} />);
    const text = words(out);
    expect(out).toContain('href="/conferences/T1?day=2027-01-14"');
    expect(text).toContain("Poster Session · 41st Conference on Hydrology");
    expect(text).toContain("Thu 14 Jan · 3:00 – 4:30 PM · Hall A");
    expect(text).toContain("Cochairs: Katie van Werkhoven, NOAA; Steven J. Burian");
    expect(text).toContain("2 posters, all up 3:00 – 4:30 PM");
    expect(text).toContain("Poster 874 matches yours");
    expect(out).toContain('href="/talks/P875"');
    expect(text).toContain("Addison Meyer");
    expect(text).toContain(match.why);
  });
});

describe("a talk's page", () => {
  test("shows its time, place, abstract and authors, and why it matches yours", () => {
    const out = html(<TalkView page={talk} />);
    const text = words(out);
    expect(out).toContain('href="/sessions/S3"');
    expect(text).toContain(`874 – ${match.title}`);
    expect(text).toContain("Thursday, January 14, 2027");
    expect(text).toContain("3:00 – 4:30 PM");
    expect(text).toContain("Hall A (Colorado Convention Center)");
    expect(text).toContain("Related to your talk");
    expect(text).toContain("Tracking wildfire smoke plumes from space");
    expect(text).toContain(match.why);
    expect(text).toContain("Colorado lacks a comprehensive database.");
    expect(text).toContain("Addison Meyer, CSU; and P. Kirstetter");
    expect(text).toContain("University of Oklahoma");
    expect(words(html(<TalkView page={{ ...talk, match: null }} />))).not.toContain("Related to your talk");
  });
});

describe("the Meeting Calendar", () => {
  test("shows the day's sessions, all-day ones folded, those holding a match first, with the same-time note", () => {
    const out = html(<CalendarView page={calendar} />);
    const text = words(out);
    expect(text).toContain("Meeting Calendar");
    expect(text).toContain("Tue 5 – Thu 14 Jan 2027 · Denver");
    expect(text).toContain("2 talks in 2 sessions match yours · Wed 13: 2");
    expect(out).toContain('href="/calendar?day=2027-01-12"');
    expect(text).toContain("Wednesday, January 13, 2027");
    expect(text).toContain("All day Quiet Room");
    expect(text).toContain("8:30 – 10:00 AM");
    expect(text).toContain("6 sessions");
    expect(text).toContain("9:15 AM J9.4 matches yours");
    expect(text).toContain("J9A also matches at this time; the matched talks start at least 15 minutes apart.");
    expect(text).toContain("4 more in this block");
    expect(out).toContain('href="/sessions/O4"');
  });

  test("with three others or fewer, they are listed without a fold", () => {
    const few = { ...calendar, blocks: [{ ...calendar.blocks[0]!, others: calendar.blocks[0]!.others.slice(0, 3) }] };
    expect(words(html(<CalendarView page={few} />))).not.toContain("more in this block");
  });

  test("the note says when the matched talks start within 15 minutes of each other", () => {
    const close = { ...calendar, blocks: [{ ...calendar.blocks[0]!, top: calendar.blocks[0]!.top.map((t) => ({ ...t, sameTime: t.sameTime && { ...t.sameTime, apart: false } })) }] };
    expect(words(html(<CalendarView page={close} />))).toContain("start within 15 minutes of each other");
  });
});

