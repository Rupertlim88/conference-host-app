// The site's requests give each page behind the gate, and only an owner can change the matches.
import { MatchesSearchResponseSchema, type MatchesSearchResponse } from "@repo/contracts/public";
import {
  AskInputSchema,
  CalendarInputSchema,
  CalendarPageSchema,
  ChangeAnswerSchema,
  ConferenceInputSchema,
  ConferencePageSchema,
  ConferencesPageSchema,
  IdInputSchema,
  MatchesStateSchema,
  PasteInputSchema,
  SessionPageSchema,
  TalkPageSchema,
  type ChangeAnswer,
  type MatchesState,
} from "@repo/host-contracts";
import type { Published, PublishedStore, PublishedTalkDetail, SavedMatches, SavedMatchesStore } from "@repo/host-store";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { router, viewerProcedure, type Context } from "./gate";
import { readPaste, talksFor, yourMatches } from "./site-matches";
import { calendarPage, conferencePage, conferencesPage, sessionPage, talkPage, type SiteData } from "./site-pages";

/** How long each process keeps the published programme before reading it again. */
const PROGRAMME_KEPT_MS = 10 * 60_000;

/** What the site's requests read and write: the published programme, kept a while, one talk's own text, the newest
 *  saved matches, and the owners who may change them, by email address. */
export interface SiteContext {
  programme: () => Promise<Published>;
  talk: (id: string) => Promise<PublishedTalkDetail | null>;
  saved: Pick<SavedMatchesStore, "latest" | "save">;
  owners: string[];
}

export function siteContext(opts: {
  published: Pick<PublishedStore, "contents" | "talk">;
  saved: SiteContext["saved"];
  owners: string[];
  now?: () => number;
}): SiteContext {
  const now = opts.now ?? Date.now;
  let kept: { at: number; programme: Promise<Published> } | null = null;
  return {
    programme() {
      if (!kept || now() - kept.at >= PROGRAMME_KEPT_MS) {
        const programme = opts.published.contents();
        kept = { at: now(), programme };
        // A failed read is not kept, so the next request reads again.
        programme.catch(() => {
          if (kept?.programme === programme) kept = null;
        });
      }
      return kept.programme;
    },
    talk: (id) => opts.published.talk(id),
    saved: opts.saved,
    owners: opts.owners,
  };
}

function found<T>(value: T | null, what: string): T {
  if (value === null) throw new TRPCError({ code: "NOT_FOUND", message: `${what} not found` });
  return value;
}

const isOwner = (ctx: Pick<Context, "viewer" | "site">) =>
  ctx.viewer !== null && ctx.site.owners.some((owner) => owner.toLowerCase() === ctx.viewer!.email.toLowerCase());

/** The saved answers, checked again as they come out of the database; answers that no longer fit show no matches. */
function savedAnswers(saved: SavedMatches | null): MatchesSearchResponse[] {
  if (!saved) return [];
  const parsed = z.array(MatchesSearchResponseSchema).safeParse(saved.answers);
  if (parsed.success) return parsed.data;
  console.error("The saved matches do not fit the conference API's contract; the site shows none.");
  return [];
}

/** Everything a page is made from, and the saved matches it came from. */
async function siteData(ctx: Context) {
  const [published, saved] = await Promise.all([ctx.site.programme(), ctx.site.saved.latest()]);
  const answers = savedAnswers(saved);
  const data: SiteData = {
    published,
    matches: saved ? yourMatches(answers, saved.yourTalk) : [],
    yourTalk: saved?.yourTalk ?? null,
    owner: isOwner(ctx),
  };
  return { data, saved, answers };
}

async function matchesState(ctx: Context): Promise<MatchesState> {
  const { data, saved, answers } = await siteData(ctx);
  const held = new Set(data.published.talks.map((t) => t.id));
  const forTalks = talksFor(answers);
  return {
    owner: data.owner,
    // Only an owner is told whether the matching API is set.
    apiSet: data.owner && ctx.settings.keySet,
    saved: saved && {
      yourTalk: saved.yourTalk,
      title: data.published.talks.find((t) => t.id === saved.yourTalk)?.title ?? forTalks.find((t) => t.id === saved.yourTalk)?.title ?? null,
      source: saved.source,
      savedAt: saved.savedAt.toISOString(),
      answers: answers.length,
      matches: data.matches.length,
      held: data.matches.filter((m) => held.has(m.talk)).length,
      talksFor: forTalks,
    },
  };
}

const notInProgramme = (talk: string): ChangeAnswer => ({ outcome: "refused", reason: `AMS's published programme has no talk ${talk}.` });

/** Saves the answers for a talk the programme holds, in place of the matches before. */
async function save(ctx: Context, answers: MatchesSearchResponse[], yourTalk: string, source: "paste" | "api"): Promise<ChangeAnswer> {
  const programme = await ctx.site.programme();
  if (!programme.talks.some((t) => t.id === yourTalk)) return notInProgramme(yourTalk);
  await ctx.site.saved.save({ answers, source, yourTalk });
  return { outcome: "saved", state: await matchesState(ctx) };
}

/** Only the owners the settings name may change the matches. */
const ownerProcedure = viewerProcedure.use(({ ctx, next }) => {
  if (!isOwner(ctx)) throw new TRPCError({ code: "FORBIDDEN", message: "Only the owners can change the matches." });
  return next();
});

export const siteRouter = router({
  conferences: viewerProcedure.output(ConferencesPageSchema).query(async ({ ctx }) => conferencesPage((await siteData(ctx)).data)),

  conference: viewerProcedure
    .input(ConferenceInputSchema)
    .output(ConferencePageSchema)
    .query(async ({ ctx, input }) => found(conferencePage((await siteData(ctx)).data, input.id, input.day), "Conference or day")),

  session: viewerProcedure
    .input(IdInputSchema)
    .output(SessionPageSchema)
    .query(async ({ ctx, input }) => found(sessionPage((await siteData(ctx)).data, input.id), "Session")),

  talk: viewerProcedure
    .input(IdInputSchema)
    .output(TalkPageSchema)
    .query(async ({ ctx, input }) => {
      const [{ data }, detail] = await Promise.all([siteData(ctx), ctx.site.talk(input.id)]);
      return talkPage(data, found(detail, "Talk"));
    }),

  calendar: viewerProcedure
    .input(CalendarInputSchema)
    .output(CalendarPageSchema)
    .query(async ({ ctx, input }) => found(calendarPage((await siteData(ctx)).data, input.day), "Day")),

  matches: viewerProcedure.output(MatchesStateSchema).query(({ ctx }) => matchesState(ctx)),

  paste: ownerProcedure
    .input(PasteInputSchema)
    .output(ChangeAnswerSchema)
    .mutation(async ({ ctx, input }): Promise<ChangeAnswer> => {
      const reading = readPaste(input.text);
      if (!reading.ok) return { outcome: "refused", reason: reading.reason };
      const forTalks = talksFor(reading.answers);
      const yourTalk = input.yourTalk ?? forTalks[0]?.id;
      if (yourTalk === undefined) return { outcome: "refused", reason: "The answers hold no matches for any talk." };
      if (!forTalks.some((t) => t.id === yourTalk)) return { outcome: "refused", reason: `The answers hold no matches for talk ${yourTalk}.` };
      return save(ctx, reading.answers, yourTalk, "paste");
    }),

  ask: ownerProcedure
    .input(AskInputSchema)
    .output(ChangeAnswerSchema)
    .mutation(async ({ ctx, input }): Promise<ChangeAnswer> => {
      if (!ctx.settings.keySet) return { outcome: "not-set" };
      const programme = await ctx.site.programme();
      if (!programme.talks.some((t) => t.id === input.talk)) return notInProgramme(input.talk);
      const answer = await ctx.api.wholeConference(input.talk);
      if (answer.status === "unavailable") return { outcome: "unavailable" };
      if (answer.judging.length > 0) return { outcome: "judging" };
      const [first] = answer.connections;
      // The API's answer, in its own form: one entry for the talk, titled as the API titles it.
      const asGiven = MatchesSearchResponseSchema.parse({
        abstracts: first ? [{ talk: input.talk, title: first.titles[0], connections: answer.connections }] : [],
      });
      return save(ctx, [asGiven], input.talk, "api");
    }),
});
