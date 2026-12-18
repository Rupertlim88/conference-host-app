"use client";
// On the matches page, an owner pastes the match JSON the conference API printed, or has the host app ask the API for a talk's matches.
import Link from "next/link";
import { ChangeAnswerSchema, type ChangeAnswer, type MatchesState } from "@repo/host-contracts";
import { useState, type FormEvent } from "react";

import { instant } from "./clock";

/** What the host app answered, or why it could not be read. */
export type Sent = ChangeAnswer | { outcome: "failed"; reason: string };

const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}es`}`;

/** What the matches are, in words. */
export function savedWords(saved: MatchesState["saved"]): string {
  if (!saved) return "No matches are saved yet.";
  const talk = saved.title ? `${saved.title} (${saved.yourTalk})` : `talk ${saved.yourTalk}`;
  const how = saved.source === "paste" ? "pasted" : "asked of the conference API";
  return `The matches are for ${talk}, ${how} on ${instant(saved.savedAt)}. They hold ${count(saved.matches, "match")}; AMS's programme holds ${saved.held} of them.`;
}

/** What was saved, or why nothing was, in words. */
export function answerWords(sent: Sent): string {
  switch (sent.outcome) {
    case "saved": {
      const saved = sent.state.saved;
      const talk = saved?.title ?? `talk ${saved?.yourTalk}`;
      return `Saved. The pages now show the matches for ${talk}: ${saved?.held ?? 0} of its ${count(saved?.matches ?? 0, "match")} are in AMS's programme.`;
    }
    case "refused":
    case "failed":
      return `Nothing was saved. ${sent.reason}`;
    case "judging":
      return "Nothing was saved: the conference API is still judging this talk. Try again shortly.";
    case "unavailable":
      return "Nothing was saved: the conference API could not answer.";
    case "not-set":
      return "Nothing was saved: the matching API is not set.";
  }
}

/** Sends a paste or a talk to the host app's request of that name, over the site's own address, and checks the
 *  answer's form before it is shown. */
export async function send(request: "paste" | "ask", input: object, fetcher: typeof fetch = fetch): Promise<Sent> {
  let response: Response;
  try {
    response = await fetcher(`/api/trpc/site.${request}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    return { outcome: "failed", reason: "The host app could not be reached." };
  }
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object" && "error" in body) {
    const error = body.error as { message?: unknown; data?: { code?: unknown } };
    const message = error.data?.code === "BAD_REQUEST" ? "The host app could not take that input." : error.message;
    return { outcome: "failed", reason: typeof message === "string" ? message : "The host app refused it." };
  }
  if (!response.ok || !body || typeof body !== "object" || !("result" in body)) {
    return { outcome: "failed", reason: `The host app could not be reached (${response.status}).` };
  }
  const parsed = ChangeAnswerSchema.safeParse((body.result as { data?: unknown }).data);
  return parsed.success ? parsed.data : { outcome: "failed", reason: "The host app's answer was not in the form it should be." };
}

/** The matches page: what the matches are, and, for an owner, pasting new ones or asking the API. */
export function MatchesView({ initial }: { initial: MatchesState }) {
  const [state, setState] = useState(initial);
  const [said, setSaid] = useState<Sent | null>(null);
  const [busy, setBusy] = useState(false);

  async function change(request: "paste" | "ask", input: object) {
    setBusy(true);
    setSaid(null);
    const sent = await send(request, input);
    if (sent.outcome === "saved") setState(sent.state);
    setSaid(sent);
    setBusy(false);
  }

  function paste(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get("text") ?? "");
    const yourTalk = String(form.get("yourTalk") ?? "").trim();
    if (text.trim() === "") return setSaid({ outcome: "refused", reason: "The paste is empty." });
    void change("paste", yourTalk ? { text, yourTalk } : { text });
  }

  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const talk = String(new FormData(event.currentTarget).get("talk") ?? "").trim();
    if (talk === "") return setSaid({ outcome: "refused", reason: "Name the talk to ask about." });
    void change("ask", { talk });
  }

  return (
    <div className="matches-page">
      <section className="ticket">
        <p className="eb">The conference API&apos;s matches</p>
        <h1>Matches</h1>
        <p className="sub-info">{savedWords(state.saved)}</p>
        {state.saved && (
          <p className="hot-line">
            <Link prefetch={false} href="/">Conferences and Symposia ›</Link> <Link prefetch={false} href="/calendar">Meeting Calendar ›</Link>
          </p>
        )}
      </section>
      {!state.owner ? (
        <p className="note">Only the owners can change the matches.</p>
      ) : (
        <>
          <form className="panel" onSubmit={paste}>
            <h2>Paste the match JSON</h2>
            <p>Paste what the conference API printed for a matches search: one answer, a list, or several one after another.</p>
            <label>
              Match JSON
              <textarea name="text" rows={10} spellCheck={false} required />
            </label>
            <label>
              The talk it is for, by its id in AMS&apos;s programme (optional: else the first talk the answers are for)
              <input name="yourTalk" autoComplete="off" />
            </label>
            <button type="submit" className="primary" disabled={busy}>
              Save the matches
            </button>
          </form>
          <form className="panel" onSubmit={ask}>
            <h2>Ask the conference API</h2>
            <p>Name a talk of AMS&apos;s programme by its id; the host app asks the conference API for its matches in the whole conference.</p>
            <label>
              Talk id
              <input name="talk" autoComplete="off" required />
            </label>
            <button type="submit" className="primary" disabled={busy || !state.apiSet}>
              Ask the conference API
            </button>
            {!state.apiSet && <p className="note">The matching API is not set, so it cannot be asked.</p>}
          </form>
        </>
      )}
      <p className={said?.outcome === "saved" ? "said ok" : "said"} role="status">
        {said ? answerWords(said) : ""}
      </p>
    </div>
  );
}
