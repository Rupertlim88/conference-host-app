// The matches graph's two requests have fixed forms.
import { MatchesFromTextRequestSchema, MatchKindSchema, SharedSideSchema } from "@repo/contracts/public";
import { z } from "zod";

import { Id } from "./programme";

/** The graph of an abstract of the test set: the abstract, or none for the demo's fixed abstract. */
export const GraphInputSchema = z.strictObject({ abstract: Id.optional() });
export type GraphInput = z.infer<typeof GraphInputSchema>;

/** An abstract pasted in: a text, and a title that may be left out, within the conference API's limits. */
export const PastedAbstractSchema = MatchesFromTextRequestSchema.pick({ title: true, text: true });
export type PastedAbstract = z.infer<typeof PastedAbstractSchema>;

/** Why an abstract of the test set and a talk meet: the matching API's description from each one's side. */
const PairWhySchema = z.strictObject({ abstractSide: z.string(), talkSide: z.string() });
/** Why a pasted abstract and a talk meet: the matching API's reason, and the methods the two share. */
const TextWhySchema = z.strictObject({ reason: z.string(), sharedMethods: z.array(z.string()) });

/** One match: the talk's title and abstract, its field (the same as the abstract's, or another), its score, what it
 *  shares with the abstract (nothing named for a pasted abstract), and why the two meet. */
export const GraphMatchSchema = z.strictObject({
  id: Id,
  title: z.string(),
  text: z.string(),
  kind: MatchKindSchema,
  score: z.number().min(0).max(1),
  shared: z.array(SharedSideSchema).max(2),
  why: z.union([PairWhySchema, TextWhySchema]),
});
export type GraphMatch = z.infer<typeof GraphMatchSchema>;

/** The abstract, how many talks it was matched against, and its matches, best first. A pasted abstract has no id,
 *  and no title when none was given. */
export const GraphSchema = z.strictObject({
  abstract: z.strictObject({ id: Id.nullable(), title: z.string().nullable(), text: z.string() }),
  talks: z.int().min(0),
  matches: z.array(GraphMatchSchema),
});
export type Graph = z.infer<typeof GraphSchema>;

/** An abstract of the test set to choose from. */
const AskerSchema = z.strictObject({ id: Id, title: z.string() });
const Askers = z.array(AskerSchema).min(1);

/** The answer for an abstract of the test set: its graph, the matching API still judging or unable to answer, or no
 *  abstract at all when the demo holds none. */
export const GraphViewSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("ready"), askers: Askers, graph: GraphSchema }),
  z.strictObject({ status: z.literal("judging"), askers: Askers, abstract: AskerSchema }),
  z.strictObject({ status: z.literal("unavailable"), askers: Askers, abstract: AskerSchema }),
  z.strictObject({ status: z.literal("empty") }),
]);
export type GraphView = z.infer<typeof GraphViewSchema>;

/** The answer for a pasted abstract: its graph, the matching API still judging or unable to answer, or what the API
 *  says the text lacks. */
export const PastedAnswerSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("ready"), graph: GraphSchema }),
  z.strictObject({ status: z.literal("judging") }),
  z.strictObject({ status: z.literal("unavailable") }),
  z.strictObject({ status: z.literal("lacking"), whatIsMissing: z.string() }),
]);
export type PastedAnswer = z.infer<typeof PastedAnswerSchema>;
