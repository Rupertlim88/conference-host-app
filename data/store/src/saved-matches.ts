// The newest matches the site shows are kept as the conference API gave them, with the talk they are for and how they came.
import type { Db } from "./connect";
import { SOCIETY_TABLES, type Society } from "./tables";

export interface SavedMatches {
  /** The conference API's answers, exactly as given. */
  answers: unknown[];
  source: "paste" | "api";
  /** The talk the matches are for. */
  yourTalk: string;
  savedAt: Date;
}

export function createSavedMatches(db: Db, society: Society) {
  const t = SOCIETY_TABLES[society].savedMatches;
  return {
    /** The newest matches, or null before any are saved. */
    async latest(): Promise<SavedMatches | null> {
      const [row] = await db.select({ answers: t.answers, source: t.source, yourTalk: t.yourTalk, savedAt: t.savedAt }).from(t).limit(1);
      return row ?? null;
    },

    /** Keeps these matches in place of the ones before, in one statement, and returns them as saved. */
    async save(matches: Omit<SavedMatches, "savedAt">): Promise<SavedMatches> {
      const values = { answers: matches.answers, source: matches.source, yourTalk: matches.yourTalk, savedAt: new Date() };
      await db.insert(t).values({ id: 1, ...values }).onConflictDoUpdate({ target: t.id, set: values });
      return values;
    },
  };
}

export type SavedMatchesStore = ReturnType<typeof createSavedMatches>;
