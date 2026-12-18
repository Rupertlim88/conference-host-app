// A small made-up programme in AMS's shape, and the conference API's answers about it, for the site's tests.
import type { Connection, MatchesSearchResponse } from "@repo/contracts/public";
import type { Published, PublishedSession, PublishedTalk } from "@repo/host-store";

export const at = (date: string, time: string) => `${date}T${time}:00-07:00`;
export const MON = "2027-01-11";
export const THU = "2027-01-14";

const session = (s: Partial<PublishedSession> & Pick<PublishedSession, "id" | "trackIds">): PublishedSession => ({
  number: "",
  title: `Session ${s.id}`,
  kind: "Session",
  format: "",
  chairs: "",
  start: null,
  end: null,
  room: "",
  building: "Colorado Convention Center",
  ...s,
});
const talk = (t: Partial<PublishedTalk> & Pick<PublishedTalk, "id" | "sessionId" | "trackIds">): PublishedTalk => ({
  number: "",
  title: `Talk ${t.id}`,
  kind: "oral",
  start: null,
  end: null,
  room: "",
  building: "Colorado Convention Center",
  presentingAuthor: `Presenter ${t.id}`,
  sort: 0,
  ...t,
});

export const published: Published = {
  meeting: { name: "107th AMS Annual Meeting", startsOn: "2027-01-10", endsOn: THU, timeZone: "America/Denver", venue: "CCC", city: "Denver, CO" },
  tracks: [
    { id: "T1", code: "HYDRO", title: "41st Conference on Hydrology", listed: true },
    { id: "T2", code: "EVENT", title: "Events", listed: true },
    { id: "T3", code: "EXHIBIT", title: "Main Exhibit Hall", listed: false },
  ],
  sessions: [
    session({ id: "S1", number: "1", trackIds: ["T1"], start: at(MON, "08:30"), end: at(MON, "09:45"), room: "304", chairs: "Chair: Alka Tiwari, NOAA, Boulder, CO; Cochairs: Ben Ode, X, Y and Cy Dee, Z" }),
    session({ id: "S2", number: "2", trackIds: ["T1"], kind: "Poster Session", format: "Poster", start: at(THU, "15:00"), end: at(THU, "16:30"), room: "Hall A" }),
    session({ id: "S3", number: "J1", trackIds: ["T1", "T2"], kind: "Joint Session", start: at(MON, "08:30"), end: at(MON, "09:45"), room: "303", chairs: "Chair: Dee Solo, Somewhere" }),
    session({ id: "S4", trackIds: ["T2"], kind: "Break", title: "Coffee Break", start: at(MON, "10:00"), end: at(MON, "10:45") }),
    session({ id: "S5", trackIds: ["T2"], kind: "Event", title: "Quiet Room", start: at(MON, "07:00"), end: at(MON, "17:00") }),
    session({ id: "S6", trackIds: ["T3"], kind: "Exhibitor", title: "AccuWeather" }),
  ],
  talks: [
    talk({ id: "K1", sessionId: "S1", trackIds: ["T1"], number: "1.1", start: at(MON, "08:30"), end: at(MON, "08:45"), sort: 1 }),
    talk({ id: "K2", sessionId: "S1", trackIds: ["T1"], number: "1.2", start: at(MON, "08:45"), end: at(MON, "09:00"), sort: 2 }),
    talk({ id: "K6", sessionId: "S1", trackIds: ["T1"], number: "1.3", start: at(MON, "09:00"), end: at(MON, "09:15"), sort: 3 }),
    talk({ id: "K3", sessionId: "S2", trackIds: ["T1"], number: "874", kind: "poster", start: at(THU, "15:00"), end: at(THU, "16:30") }),
    talk({ id: "K4", sessionId: "S3", trackIds: ["T1"], number: "J1.1", start: at(MON, "08:30"), end: at(MON, "08:45") }),
    talk({ id: "K5", sessionId: "S1", trackIds: ["T1"], kind: "break", title: "Discussion", sort: 4 }),
  ],
};


const VERSION = "pv_8f3k2Qw9xLm0ZpT4vN7aBc";

/** One connection as the conference API gives it, the main talk first. */
export const connection = (main: string, other: string, why: string, extra: Partial<Connection> = {}): Connection => ({
  talks: [main, other],
  titles: [`Talk ${main}`, `Talk ${other}`],
  restriction: { type: "conference" },
  rank: 1,
  score: 0.8,
  kind: "core",
  shared: ["intent"],
  descriptions: [why, `From ${other}'s side.`],
  methods: [],
  programmeVersion: VERSION,
  ...extra,
});

/** One answer of the conference API's matches search, for one main talk. */
export const answer = (main: string, ...connections: Connection[]): MatchesSearchResponse => ({
  abstracts: [{ talk: main, title: `Talk ${main}`, connections }],
});
