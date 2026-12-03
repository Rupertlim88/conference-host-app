// The matches graph shows the matching API's matches for an abstract of the test set, or for an abstract pasted in, as the host app's talks.
import type { TalkInput } from "@repo/contracts";
import type { Connection, TextMatch } from "@repo/contracts/public";
import {
  GraphInputSchema,
  GraphViewSchema,
  PastedAbstractSchema,
  PastedAnswerSchema,
  type GraphMatch,
  type GraphView,
  type PastedAbstract,
  type PastedAnswer,
} from "@repo/host-contracts";
import type { DemoSettings, TestSets } from "@repo/host-store";

import { router, viewerProcedure } from "./gate";
import type { ConferenceApi } from "./matching-api";
import { toPartnerTalk, type SyncTalk } from "./send";

export interface GraphDeps {
  store: { talksForSync(): Promise<SyncTalk[]> };
  testSets: Pick<TestSets, "latest">;
  demo: Pick<DemoSettings, "fixedAbstract">;
  api: ConferenceApi;
}

/** The talks a send carries, by id, each with its title and abstract as the send carries them. */
async function sentTalks(store: GraphDeps["store"]): Promise<Map<string, TalkInput>> {
  const sent = (await store.talksForSync()).map(toPartnerTalk).filter((t): t is TalkInput => t !== null);
  return new Map(sent.map((t) => [t.id, t]));
}

/** The matches in the API's order, each talk at its first listing. */
function firstOfEach(matches: GraphMatch[]): GraphMatch[] {
  const seen = new Set<string>();
  return matches.filter((m) => !seen.has(m.id) && seen.add(m.id));
}

/** A connection from the abstract as a match: the other talk, with each talk's side of why the two meet. */
function fromConnection(connection: Connection, sent: Map<string, TalkInput>): GraphMatch | null {
  const other = sent.get(connection.talks[1]);
  if (!other) return null;
  const { kind, score, shared, descriptions } = connection;
  const why = { abstractSide: descriptions[0], talkSide: descriptions[1] };
  return { id: other.id, title: other.title, text: other.abstract, kind, score, shared, why };
}

/** A match for a pasted text: the talk, with the API's reason and the methods the two share. */
function fromTextMatch(match: TextMatch, sent: Map<string, TalkInput>): GraphMatch | null {
  const other = sent.get(match.talk);
  if (!other) return null;
  const why = { reason: match.reason, sharedMethods: match.sharedMethods };
  return { id: other.id, title: other.title, text: other.abstract, kind: match.kind, score: match.score, shared: [], why };
}

/** The abstracts to choose from: the latest test set's abstracts tested, or before one arrives the demo's fixed
 *  abstract; only those a send carries, so each has its abstract. */
async function askersOf(deps: GraphDeps, sent: Map<string, TalkInput>) {
  const testSet = await deps.testSets.latest();
  const ids = testSet ? testSet.askers : [(await deps.demo.fixedAbstract())?.id];
  return ids.flatMap((id) => (id && sent.has(id) ? [{ id, title: sent.get(id)!.title }] : []));
}

/** The graph of an abstract of the test set: its matches among every other talk a send carries. One the test set
 *  does not test gives the first, the demo's fixed abstract. */
export async function graphView(abstract: string | undefined, deps: GraphDeps): Promise<GraphView> {
  const sent = await sentTalks(deps.store);
  const askers = await askersOf(deps, sent);
  if (askers.length === 0) return { status: "empty" };
  const chosen = askers.find((a) => a.id === abstract) ?? askers[0]!;
  const pool = [...sent.keys()].filter((id) => id !== chosen.id);
  const answer = await deps.api.verdicts(chosen.id, pool);
  if (answer.status === "unavailable") return { status: "unavailable", askers, abstract: chosen };
  if (answer.judging.length > 0) return { status: "judging", askers, abstract: chosen };
  const matches = firstOfEach(answer.connections.flatMap((c) => fromConnection(c, sent) ?? []));
  const text = sent.get(chosen.id)!.abstract;
  return { status: "ready", askers, graph: { abstract: { ...chosen, text }, talks: pool.length, matches } };
}

/** The graph of a pasted abstract: the matching API's matches for its text among the talks a send carries. The text
 *  goes only to the matching API, and is never stored or logged. */
export async function matchesFromText(pasted: PastedAbstract, deps: GraphDeps): Promise<PastedAnswer> {
  const [sent, answer] = await Promise.all([sentTalks(deps.store), deps.api.fromText(pasted)]);
  if (answer.status !== "answered") return answer;
  const matches = firstOfEach(answer.matches.flatMap((m) => fromTextMatch(m, sent) ?? []));
  const abstract = { id: null, title: pasted.title ?? null, text: pasted.text };
  return { status: "ready", graph: { abstract, talks: sent.size, matches } };
}

/** The graph's two requests, behind the gate: a query for an abstract of the test set, and a mutation, whose body
 *  carries the text, for a pasted abstract. */
export const graphRouter = router({
  view: viewerProcedure
    .input(GraphInputSchema)
    .output(GraphViewSchema)
    .query(({ ctx, input }) => graphView(input.abstract, ctx)),
  fromText: viewerProcedure
    .input(PastedAbstractSchema)
    .output(PastedAnswerSchema)
    .mutation(({ ctx, input }) => matchesFromText(input, ctx)),
});
