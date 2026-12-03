// The matches graph can show the meeting's conference and AAAS's, each with its own papers and key.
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
    pubmedIds: [...range(42842643, 42842685), "42853912", ...range(42853914, 42853953), ...range(42873844, 42873859)],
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
  };
  const others = OTHER_CONFERENCES.map(({ id, name, keySetting, pubmedIds }): GraphConference => {
    const key = opts.keys[keySetting];
    return {
      id,
      name,
      api: opts.url && key ? conferenceApi({ url: opts.url, key, conference: id }) : opts.saved(id),
      papers: () => opts.pubmed.papers([...pubmedIds]),
    };
  });
  return [meeting, ...others];
}
