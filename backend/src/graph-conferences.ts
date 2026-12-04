// The matches graph can show the meeting's conference, AAAS's and ASCO's, each with its own papers and key.
import type { TalkInput } from "@repo/contracts";
import type { Society } from "@repo/host-contracts";

import { CONFERENCE_IDS, conferenceApi, type ConferenceApi } from "./matching-api";
import type { Paper, Pubmed } from "./pubmed";
import { toPartnerTalk, type SyncTalk } from "./send";

/** A conference the graph can show: its id at the conference API, its name, the matching API asked about it with the
 *  conference's own key, and its papers by id, or null when they cannot be read. */
export interface GraphConference {
  id: string;
  name: string;
  api: ConferenceApi;
  papers(): Promise<Map<string, Paper> | null>;
  /** The conference's own abstracts to choose from, the first opened on; the meeting's come from the test set. */
  abstracts: readonly string[];
}

const MEETING_NAMES: Record<Society, string> = { ams: "AMS 2027 Annual Meeting" };

/** The PubMed ids from `first` to `last`. */
const range = (first: number, last: number) => Array.from({ length: last - first + 1 }, (_, i) => String(first + i));

/** The conferences other than the meeting's, each held at the conference API by its papers' PubMed ids, and asked
 *  about with the key in its own setting. */
export const OTHER_CONFERENCES = [
  {
    id: "aaas-2027",
    name: "AAAS: Science Advances, 9 and 16 October 2026",
    keySetting: "CONFERENCE_API_KEY_AAAS_2027",
    abstracts: [],
    pubmedIds: [...range(42842643, 42842685), "42853912", ...range(42853914, 42853953), ...range(42873844, 42873859)],
  },
  {
    id: "asco-2027",
    name: "ASCO: papers in ASCO journals, 2025 and 2026",
    keySetting: "CONFERENCE_API_KEY_ASCO_2027",
    abstracts: ["41616224"],
    pubmedIds: [
      "39303200", "39378392", "39393026", "39514826", "39571127", "39657078", "39671538", "39705615", "39761486",
      "39772830", "40168636", "40179327", "40239134", "40294366", "40300120", "40479620", "40523209", "40577682",
      "40623279", "40627813", "40644657", "40669018", "40690729", "40758955", "40789102", "40834324", "40924973",
      "41086386", "41115255", "41115259", "41264897", "41329901", "41370738", "41411608", "41418080", "41494146",
      "41512237", "41592271", "41616224", "41759057", "41791010", "42018969", "42090635", "42212672", "42218651",
      "42218652", "42275626", "42284546", "42441924", "42497369", "42550995", "42696691", "42696696", "42771837",
      "43024850",
    ],
  },
] as const;

/** The talks a send carries, as papers by id. */
async function meetingPapers(store: { talksForSync(): Promise<SyncTalk[]> }): Promise<Map<string, Paper>> {
  const sent = (await store.talksForSync()).map(toPartnerTalk).filter((t): t is TalkInput => t !== null);
  return new Map(sent.map(({ id, title, abstract }) => [id, { id, title, abstract }]));
}

/** The meeting's conference, then every other, each with its papers and the matching API asked with its own key. */
export function graphConferences(opts: {
  society: Society;
  store: { talksForSync(): Promise<SyncTalk[]> };
  /** The matching API for the meeting's conference. */
  api: ConferenceApi;
  /** The matching API's address, or null when none is set. */
  url: string | null;
  /** The other conferences' keys, by setting name. */
  keys: Record<string, string>;
  pubmed: Pubmed;
  /** The matching API that answers from the answers given earlier for a conference, used without its key. */
  saved: (conference: string) => ConferenceApi;
}): GraphConference[] {
  const meeting: GraphConference = {
    id: CONFERENCE_IDS[opts.society],
    name: MEETING_NAMES[opts.society],
    api: opts.api,
    papers: () => meetingPapers(opts.store),
    abstracts: [],
  };
  const others = OTHER_CONFERENCES.map(({ id, name, keySetting, pubmedIds, abstracts }): GraphConference => {
    const key = opts.keys[keySetting];
    return {
      id,
      name,
      api: opts.url && key ? conferenceApi({ url: opts.url, key, conference: id }) : opts.saved(id),
      papers: () => opts.pubmed.papers([...pubmedIds]),
      abstracts,
    };
  });
  return [meeting, ...others];
}
