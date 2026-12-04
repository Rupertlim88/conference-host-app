// The matches graph shows the matching API's matches for an abstract of the test set, or for a pasted paper of any conference it can show, as that conference's papers.
import type { Connection } from "@repo/contracts/public";
import {
  GraphInputSchema,
  GraphViewSchema,
  PastedAbstractSchema,
  PastedAnswerSchema,
  type Graph,
  type GraphInput,
  type GraphMatch,
  type GraphView,
  type PastedAbstract,
  type PastedAnswer,
} from "@repo/host-contracts";
import type { DemoSettings, TestSets } from "@repo/host-store";
import { TRPCError } from "@trpc/server";

import { router, viewerProcedure } from "./gate";
import type { GraphConference } from "./graph-conferences";
import type { ConnectionsAnswer } from "./matching-api";
import type { Paper } from "./pubmed";

export interface GraphDeps {
  testSets: Pick<TestSets, "latest">;
  demo: Pick<DemoSettings, "fixedAbstract">;
  /** The conferences the graph can show, the meeting's first. */
  conferences: GraphConference[];
}

/** The matches in the API's order, each paper at its first listing. */
function firstOfEach(matches: GraphMatch[]): GraphMatch[] {
  const seen = new Set<string>();
  return matches.filter((m) => !seen.has(m.id) && seen.add(m.id));
}

/** A connection from the abstract as a match: the other paper, with each side of why the two meet. */
function fromConnection(connection: Connection, papers: Map<string, Paper>): GraphMatch | null {
  const other = papers.get(connection.talks[1]);
  if (!other) return null;
  const { kind, score, shared, descriptions } = connection;
  return { id: other.id, title: other.title, text: other.abstract, kind, score, shared, why: { abstractSide: descriptions[0], talkSide: descriptions[1] } };
}

/** The paper's graph: its matches among the conference's other papers, best first. */
function graphOf(paper: Paper, connections: Connection[], papers: Map<string, Paper>): Graph {
  const matches = firstOfEach(connections.flatMap((c) => fromConnection(c, papers) ?? []));
  return { abstract: { id: paper.id, title: paper.title, text: paper.abstract }, talks: papers.size - 1, matches };
}

const judged = (answer: ConnectionsAnswer): answer is Extract<ConnectionsAnswer, { status: "ok" }> =>
  answer.status === "ok" && answer.judging.length === 0;

/** The abstracts to choose from: the latest test set's abstracts tested, or before one arrives the demo's fixed
 *  abstract; only those among the meeting's papers, so each has its abstract. */
async function askersOf(deps: GraphDeps, papers: Map<string, Paper>) {
  const testSet = await deps.testSets.latest();
  const ids = testSet ? testSet.askers : [(await deps.demo.fixedAbstract())?.id];
  return ids.flatMap((id) => (id && papers.has(id) ? [{ id, title: papers.get(id)!.title }] : []));
}

/** Another conference's own abstracts to choose from, only those among its papers, so each has its abstract. */
const ownAbstracts = (conference: GraphConference, papers: Map<string, Paper>) =>
  conference.abstracts.flatMap((id) => (papers.has(id) ? [{ id, title: papers.get(id)!.title }] : []));

/** The graph of an abstract to choose from: its matches in its conference's whole conference. The meeting's are the
 *  test set's abstracts, and another conference's its own; one not among them gives the first, which for the meeting's
 *  is the demo's fixed abstract. */
export async function graphView(input: GraphInput, deps: GraphDeps): Promise<GraphView> {
  const conferences = deps.conferences.map(({ id, name }) => ({ id, name }));
  const meeting = deps.conferences[0]!;
  const conference = input.conference ? deps.conferences.find((c) => c.id === input.conference) : meeting;
  if (!conference) throw new TRPCError({ code: "NOT_FOUND", message: "The graph cannot show that conference." });
  const papers = (await conference.papers()) ?? new Map<string, Paper>();
  const askers = conference === meeting ? await askersOf(deps, papers) : ownAbstracts(conference, papers);
  if (askers.length === 0) return { status: "empty", conferences };
  const chosen = askers.find((a) => a.id === input.abstract) ?? askers[0]!;
  const answer = await conference.api.wholeConference(chosen.id);
  if (answer.status === "unavailable") return { status: "unavailable", conferences, askers, abstract: chosen };
  if (!judged(answer)) return { status: "judging", conferences, askers, abstract: chosen };
  return { status: "ready", conferences, askers, graph: graphOf(papers.get(chosen.id)!, answer.connections, papers) };
}

/** Text with case, accents, spaces and punctuation set aside. */
const plain = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const wordsOf = (text: string) => new Set(plain(text).split(" ").filter(Boolean));

/** The share of the two texts' words that both hold. */
function sharedShare(a: Set<string>, b: Set<string>): number {
  const both = [...a].filter((w) => b.has(w)).length;
  return both / new Set([...a, ...b]).size;
}

/** Which paper a pasted abstract is: the one with its title, else the one whose abstract holds the text or is held in
 *  it, else the one sharing most of its words, at least two thirds; or null. */
export function findPaper(pasted: Pick<PastedAbstract, "title" | "text">, papers: Paper[]): Paper | null {
  const only = (found: Paper[]) => (found.length === 1 ? found[0]! : null);
  if (pasted.title) {
    const title = plain(pasted.title);
    const byTitle = only(papers.filter((p) => plain(p.title) === title));
    if (byTitle) return byTitle;
  }
  const text = plain(pasted.text);
  const holding = only(
    papers.filter((p) => {
      const abstract = plain(p.abstract);
      return abstract.includes(text) || text.includes(abstract);
    }),
  );
  if (holding) return holding;
  const words = wordsOf(pasted.text);
  let best: Paper | null = null;
  let bestShare = 2 / 3;
  for (const p of papers) {
    const share = sharedShare(words, wordsOf(p.abstract));
    if (share > bestShare || (share === bestShare && !best)) [best, bestShare] = [p, share];
  }
  return best;
}

/** The graph of a pasted paper: found among the chosen conference's papers, then its matches in that conference's
 *  whole conference. The text is never stored, logged or sent anywhere. */
export async function matchesForPasted(pasted: PastedAbstract, deps: GraphDeps): Promise<PastedAnswer> {
  const conference = pasted.conference ? deps.conferences.find((c) => c.id === pasted.conference) : deps.conferences[0];
  if (!conference) throw new TRPCError({ code: "NOT_FOUND", message: "The graph cannot show that conference." });
  const papers = await conference.papers();
  if (!papers) return { status: "unavailable" };
  const paper = findPaper(pasted, [...papers.values()]);
  if (!paper) return { status: "unknown" };
  const answer = await conference.api.wholeConference(paper.id);
  if (answer.status === "unavailable") return { status: "unavailable" };
  if (!judged(answer)) return { status: "judging", abstract: { id: paper.id, title: paper.title } };
  return { status: "ready", graph: graphOf(paper, answer.connections, papers) };
}

/** The graph's two requests, behind the gate: a query for an abstract of the test set, and a mutation, whose body
 *  carries the text, for a pasted paper. */
export const graphRouter = router({
  view: viewerProcedure
    .input(GraphInputSchema)
    .output(GraphViewSchema)
    .query(({ ctx, input }) => graphView(input, ctx)),
  fromText: viewerProcedure
    .input(PastedAbstractSchema)
    .output(PastedAnswerSchema)
    .mutation(({ ctx, input }) => matchesForPasted(input, ctx)),
});
