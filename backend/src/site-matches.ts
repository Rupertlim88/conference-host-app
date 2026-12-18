// What the conference API returned is read as its answers, and your talk's matches are taken from them in the API's order.
import { MatchesSearchResponseSchema, type Connection, type MatchesSearchResponse } from "@repo/contracts/public";

export type PasteReading = { ok: true; answers: MatchesSearchResponse[] } | { ok: false; reason: string };

/** A match of your talk: the other talk, its kind and score, what it shares with yours, and why the two meet, in the
 *  main talk's description, as the API wrote it. */
export interface YourMatch {
  talk: string;
  kind: Connection["kind"];
  score: number;
  shared: Connection["shared"];
  why: string;
}

/** The JSON values printed one after another in a text, each an object or a list, or null when the text is not that. */
function printedValues(text: string): string[] | null {
  const values: string[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') inString = false;
    } else if (depth === 0) {
      if (c === "{" || c === "[") {
        start = i;
        depth = 1;
      } else if (!/\s/.test(c!)) return null;
    } else if (c === '"') inString = true;
    else if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") {
      depth--;
      if (depth === 0) values.push(text.slice(start, i + 1));
    }
  }
  return depth === 0 ? values : null;
}

/** Every value in the paste: one, a list, or several printed one after another; or why the paste is not JSON. */
function pastedValues(text: string): { ok: true; values: unknown[] } | { ok: false; reason: string } {
  try {
    const value: unknown = JSON.parse(text);
    return { ok: true, values: Array.isArray(value) ? value : [value] };
  } catch (whole) {
    const notJson = (error: unknown) => ({ ok: false as const, reason: `The paste is not JSON: ${(error as Error).message}` });
    const pieces = printedValues(text);
    if (!pieces || pieces.length < 2) return notJson(whole);
    try {
      return { ok: true, values: pieces.map((piece) => JSON.parse(piece) as unknown) };
    } catch (error) {
      return notJson(error);
    }
  }
}

/** A refusal the API printed: a problem with a title and a status. */
const refusalTitle = (value: unknown): string | null =>
  typeof value === "object" && value !== null && typeof (value as { title?: unknown }).title === "string" && typeof (value as { status?: unknown }).status === "number"
    ? (value as { title: string }).title
    : null;

/** Reads the match JSON the conference API printed; every answer must be what its contract says a matches search
 *  returns. The text itself is never logged. */
export function readPaste(text: string): PasteReading {
  if (text.trim() === "") return { ok: false, reason: "The paste is empty." };
  const pasted = pastedValues(text);
  if (!pasted.ok) return pasted;
  if (pasted.values.length === 0) return { ok: false, reason: "The paste holds no answers." };
  const answers: MatchesSearchResponse[] = [];
  for (const [i, value] of pasted.values.entries()) {
    const parsed = MatchesSearchResponseSchema.safeParse(value);
    if (parsed.success) {
      answers.push(parsed.data);
      continue;
    }
    const refusal = refusalTitle(value);
    if (refusal !== null) return { ok: false, reason: `Answer ${i + 1} is the conference API's refusal, not its matches: ${refusal}` };
    const issue = parsed.error.issues[0]!;
    const where = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
    return { ok: false, reason: `Answer ${i + 1} is not what the conference API returns for a matches search: ${where}${issue.message}` };
  }
  return { ok: true, answers };
}

/** The talks the answers are for: their entries' main talks, in the order they first appear. */
export function talksFor(answers: MatchesSearchResponse[]): { id: string; title: string }[] {
  const seen = new Map<string, string>();
  for (const entry of answers.flatMap((answer) => answer.abstracts)) if (!seen.has(entry.talk)) seen.set(entry.talk, entry.title);
  return [...seen].map(([id, title]) => ({ id, title }));
}

/** Your talk's matches: the other talk of every connection listed for it, in the API's order, each talk once. */
export function yourMatches(answers: MatchesSearchResponse[], yourTalk: string): YourMatch[] {
  const matches = new Map<string, YourMatch>();
  for (const entry of answers.flatMap((answer) => answer.abstracts)) {
    if (entry.talk !== yourTalk) continue;
    for (const c of entry.connections) {
      const talk = c.talks[1];
      if (!matches.has(talk)) matches.set(talk, { talk, kind: c.kind, score: c.score, shared: c.shared, why: c.descriptions[0] });
    }
  }
  return [...matches.values()];
}
