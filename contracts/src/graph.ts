// The matches graph's two requests have fixed forms.
import { ConferenceIdSchema, MatchesFromTextRequestSchema, MatchKindSchema, SharedSideSchema } from "@repo/contracts/public";
import { z } from "zod";

import { Id } from "./programme";

/** The graph of an abstract to choose from: the conference, or none for the meeting's, and the abstract, or none for
 *  the first, which for the meeting's is the demo's fixed abstract. */
export const GraphInputSchema = z.strictObject({ conference: ConferenceIdSchema.optional(), abstract: Id.optional() });
export type GraphInput = z.infer<typeof GraphInputSchema>;

/** A paper's abstract pasted in: the conference, or none for the equipped UI's, a text, and a title that may be left
 *  out, within the conference API's limits. */
export const PastedAbstractSchema = MatchesFromTextRequestSchema.pick({ title: true, text: true }).extend({
  conference: ConferenceIdSchema.optional(),
});
export type PastedAbstract = z.infer<typeof PastedAbstractSchema>;

/** Why two talks meet: the matching API's description from each one's side. */
const WhySchema = z.strictObject({ abstractSide: z.string(), talkSide: z.string() });

/** One match: the talk's title and abstract, its field (the same as the abstract's, or another), its score, what it
 *  shares with the abstract, and why the two meet. */
export const GraphMatchSchema = z.strictObject({
  id: Id,
  title: z.string(),
  text: z.string(),
  kind: MatchKindSchema,
  score: z.number().min(0).max(1),
  shared: z.array(SharedSideSchema).max(2),
  why: WhySchema,
});
export type GraphMatch = z.infer<typeof GraphMatchSchema>;

/** The abstract, how many talks it was matched against, and its matches, best first. */
export const GraphSchema = z.strictObject({
  abstract: z.strictObject({ id: Id, title: z.string(), text: z.string() }),
  talks: z.int().min(0),
  matches: z.array(GraphMatchSchema),
});
export type Graph = z.infer<typeof GraphSchema>;

/** A conference the graph can show, by the conference API's id, with its name. */
const ConferenceSchema = z.strictObject({ id: ConferenceIdSchema, name: z.string().min(1) });
/** The conferences the graph can show, the equipped UI's first. */
const Conferences = z.array(ConferenceSchema).min(1);

/** An abstract to choose from, or the paper a pasted abstract was found to be. */
const AskerSchema = z.strictObject({ id: Id, title: z.string() });
const Askers = z.array(AskerSchema).min(1);

/** The answer for an abstract of the test set: its graph, the matching API still judging or unable to answer, or no
 *  abstract at all when the demo holds none; each with the conferences the graph can show. */
export const GraphViewSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("ready"), conferences: Conferences, askers: Askers, graph: GraphSchema }),
  z.strictObject({ status: z.literal("judging"), conferences: Conferences, askers: Askers, abstract: AskerSchema }),
  z.strictObject({ status: z.literal("unavailable"), conferences: Conferences, askers: Askers, abstract: AskerSchema }),
  z.strictObject({ status: z.literal("empty"), conferences: Conferences }),
]);
export type GraphView = z.infer<typeof GraphViewSchema>;

/** The answer for a pasted abstract: the graph of the paper found, the matching API still judging that paper or
 *  unable to answer, or the text none of the conference's papers. */
export const PastedAnswerSchema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("ready"), graph: GraphSchema }),
  z.strictObject({ status: z.literal("judging"), abstract: AskerSchema }),
  z.strictObject({ status: z.literal("unavailable") }),
  z.strictObject({ status: z.literal("unknown") }),
]);
export type PastedAnswer = z.infer<typeof PastedAnswerSchema>;
