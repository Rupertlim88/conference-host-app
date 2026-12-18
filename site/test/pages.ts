// The backend's forms of the site's pages, made up in AMS's shape, for the views' tests.
import type {
  CalendarPage,
  ConferencePage,
  ConferencesPage,
  SessionCard,
  SessionPage,
  SiteFrame,
  SiteMatch,
  TalkPage,
} from "@repo/host-contracts";

export const frame: SiteFrame = {
  yourTalk: { id: "Y1", number: "J9.1", title: "Tracking wildfire smoke plumes from space", sessionId: "S9" },
  held: 2,
  owner: false,
};
export const noMatches: SiteFrame = { yourTalk: null, held: 0, owner: false };

export const match: SiteMatch = {
  talk: "P874",
  number: "874",
  title: "Assembly and Quantitative Analysis of Burn Scar Induced Flash Flood and Debris Flow Events",
  sessionId: "S3",
  date: "2027-01-14",
  start: "15:00",
  kind: "core",
  score: 0.82,
  shared: ["intent"],
  why: "You follow a fire's smoke downwind; this poster follows the floods it leaves behind.",
};

export const card = (over: Partial<SessionCard> = {}): SessionCard => ({
  id: "S3",
  number: "J1B",
  title: "Building Urban and Community Resilience",
  kind: "Joint Session",
  format: "",
  date: "2027-01-14",
  start: "15:00",
  end: "16:30",
  room: "Hall A",
  talks: 5,
  chair: "Alka Tiwari",
  coChairs: true,
  yours: false,
  matches: [],
  ...over,
});

export const conferences: ConferencesPage = {
  frame,
  conferences: [
    { id: "T1", title: "41st Conference on Hydrology", firstDay: "2027-01-11", lastDay: "2027-01-14", sessions: 40, yours: false, matchedTalks: 1, matchedSessions: [card({ matches: [match] })] },
    { id: "T2", title: "26th Annual Student Conference", firstDay: "2027-01-09", lastDay: "2027-01-10", sessions: 65, yours: true, matchedTalks: 0, matchedSessions: [] },
  ],
};

export const conference: ConferencePage = {
  frame,
  conference: { id: "T1", title: "41st Conference on Hydrology", firstDay: "2027-01-11", lastDay: "2027-01-14", matchedTalks: 1, firstMatch: match },
  days: [
    { date: "2027-01-11", matchedTalks: 0 },
    { date: "2027-01-14", matchedTalks: 1 },
  ],
  day: "2027-01-14",
  blocks: [
    { start: "10:00", end: "10:45", sessions: [card({ id: "B1", number: "", title: "Coffee Break", kind: "Break", talks: 0, chair: "", coChairs: false, room: "" })] },
    { start: "15:00", end: "16:30", sessions: [card({ matches: [match] }), card({ id: "S4", number: "J2A", title: "Extreme Precipitation II", chair: "Kelly M. Mahoney", coChairs: false })] },
  ],
};

export const session: SessionPage = {
  frame,
  session: {
    ...card({ kind: "Poster Session", number: "", title: "Advancing the Hydrology–Meteorology Interface", matches: [match] }),
    building: "Colorado Convention Center",
    chairs: "Cochairs: Katie van Werkhoven, NOAA; Steven J. Burian",
    conferences: [{ id: "T1", title: "41st Conference on Hydrology" }],
  },
  talks: [
    { id: "P874", number: "874", title: match.title, kind: "poster", start: "15:00", end: "16:30", presenter: "Addison Meyer", yours: false, match },
    { id: "P875", number: "875", title: "Propagating Tropical Cyclone Forecast Uncertainty", kind: "poster", start: "15:00", end: "16:30", presenter: "Renato Amorim", yours: false, match: null },
  ],
};

export const talk: TalkPage = {
  frame,
  talk: {
    id: "P874",
    number: "874",
    title: match.title,
    kind: "poster",
    date: "2027-01-14",
    start: "15:00",
    end: "16:30",
    room: "Hall A",
    building: "Colorado Convention Center",
    abstract: "Wildfire burn scars promote highly impactful flash flood events.\n\nColorado lacks a comprehensive database.",
    authorLine: "Addison Meyer, CSU; and P. Kirstetter",
    affiliations: ["Colorado State University", "University of Oklahoma"],
    yours: false,
    session: { id: "S3", number: "", title: "Advancing the Hydrology–Meteorology Interface", kind: "Poster Session" },
    conference: { id: "T1", title: "41st Conference on Hydrology" },
  },
  match,
};

const j9 = card({ id: "S9", number: "J9", title: "Progress in Wildland Fire and Smoke Monitoring", start: "08:30", end: "10:00", date: "2027-01-13", room: "Room 605", matches: [{ ...match, talk: "J94", number: "J9.4", start: "09:15" }] });
const j9a = card({ id: "S10", number: "J9A", title: "Wildfire Influence on Aerosol, Cloud, and Climate I", start: "08:30", end: "10:00", date: "2027-01-13", room: "Room 207", matches: [{ ...match, talk: "J9A1", number: "J9A.1", start: "08:30" }] });

export const calendar: CalendarPage = {
  frame,
  meeting: { name: "107th AMS Annual Meeting", firstDay: "2027-01-05", lastDay: "2027-01-14", city: "Denver" },
  matchedTalks: 2,
  matchedSessions: 2,
  days: [
    { date: "2027-01-12", matchedTalks: 0 },
    { date: "2027-01-13", matchedTalks: 2 },
  ],
  day: "2027-01-13",
  allDay: [card({ id: "Q1", title: "Quiet Room", kind: "Event", start: "07:00", end: "18:00", talks: 0, chair: "", coChairs: false })],
  blocks: [
    {
      start: "08:30",
      end: "10:00",
      top: [
        { card: j9, sameTime: { sessions: [{ id: "S10", number: "J9A", kind: "Joint Session" }], apart: true } },
        { card: j9a, sameTime: { sessions: [{ id: "S9", number: "J9", kind: "Joint Session" }], apart: true } },
      ],
      others: [1, 2, 3, 4].map((n) => card({ id: `O${n}`, number: `${n}`, title: `Other session ${n}`, start: "08:30", end: "10:00" })),
    },
  ],
};
