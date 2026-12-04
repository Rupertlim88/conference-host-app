// Without a conference's key, the graph draws the answers the conference API gave earlier for that conference, kept as the API gave them.
import { MatchesSearchResponseSchema, type MatchesSearchResponse } from "@repo/contracts/public";

import aaas2027 from "./saved-answers/aaas-2027.json";
import asco2027 from "./saved-answers/asco-2027.json";
import ohbm2027 from "./saved-answers/ohbm-2027.json";
import { unconfiguredApi, type ConferenceApi } from "./matching-api";

/** The answers kept for each conference, by its id at the conference API, as their files hold them. */
export const SAVED_ANSWERS: Record<string, unknown[]> = { "aaas-2027": aaas2027, "asco-2027": asco2027, "ohbm-2027": ohbm2027 };

/** Each answer checked against the conference API's contract; one that does not fit stops the backend being built. */
function checked(answers: unknown[]): MatchesSearchResponse[] {
  return answers.map((answer, i) => {
    const parsed = MatchesSearchResponseSchema.safeParse(answer);
    if (!parsed.success) throw new Error(`Saved answer ${i + 1} does not fit the conference API's contract.`);
    return parsed.data;
  });
}

/** A matching API that answers a paper's matches in the whole conference from the answers given earlier, in the API's
 *  order; a paper with none is unavailable, and it answers nothing else. */
export function savedApi(answers: unknown[]): ConferenceApi {
  const entries = checked(answers).flatMap((answer) => answer.abstracts);
  return {
    ...unconfiguredApi,
    async wholeConference(talkId) {
      const own = entries.filter((entry) => entry.talk === talkId);
      if (own.length === 0) return { status: "unavailable" };
      return { status: "ok", connections: own.flatMap((entry) => entry.connections), judging: [] };
    },
  };
}

/** The answers given earlier for a conference: none for a conference with no file. */
export const savedApiFor = (conference: string): ConferenceApi => savedApi(SAVED_ANSWERS[conference] ?? []);
