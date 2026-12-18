// The page asks the host app for the matches, and asks again while the matching API judges.

// Every function here also runs in the browser, inlined in the page, so each uses only its arguments, the browser's
// own names and the other functions here.

/** Whether an answer from the host app has a form the graph can use: one of the answers the host can give, any
 *  conferences it names each with an id and a name, and, when it is a graph, an abstract with its matches, each with
 *  what the picture and the panel need. */
export function isAnswer(data) {
  const text = (value) => typeof value === "string";
  const isMatch = (m) =>
    m !== null &&
    typeof m === "object" &&
    text(m.id) &&
    text(m.title) &&
    text(m.text) &&
    (m.kind === "core" || m.kind === "unexpected") &&
    typeof m.score === "number" &&
    Array.isArray(m.shared) &&
    m.why !== null &&
    typeof m.why === "object";
  const isGraph = (g) =>
    g !== null &&
    typeof g === "object" &&
    g.abstract !== null &&
    typeof g.abstract === "object" &&
    text(g.abstract.title) &&
    text(g.abstract.text) &&
    Number.isInteger(g.talks) &&
    Array.isArray(g.matches) &&
    g.matches.every(isMatch);
  const isConference = (c) => c !== null && typeof c === "object" && text(c.id) && text(c.name);
  if (data === null || typeof data !== "object") return false;
  if (data.conferences !== undefined && !(Array.isArray(data.conferences) && data.conferences.every(isConference))) return false;
  switch (data.status) {
    case "ready":
      return isGraph(data.graph) && (data.askers === undefined || Array.isArray(data.askers));
    case "judging":
    case "unavailable":
    case "empty":
    case "unknown":
      return true;
    default:
      return false;
  }
}

/** One of the host app's tRPC requests, sent as the UI's requests are: a query with its input in the address, a
 *  mutation with its input in the body. Gives the host's answer once its form is checked, or what went wrong. */
export async function askHost(request, input, { mutation = false, fetcher = fetch } = {}) {
  const address = mutation ? `/api/trpc/${request}` : `/api/trpc/${request}?input=${encodeURIComponent(JSON.stringify(input))}`;
  const init = mutation ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) } : {};
  let response;
  try {
    response = await fetcher(address, init);
  } catch {
    return { status: "refused", why: "The host app could not be reached." };
  }
  if (response.status === 401) return { status: "refused", why: "Your sign-in has lapsed. Sign in again to use the graph." };
  if (!response.ok) return { status: "refused", why: `The host app could not answer (status ${response.status}).` };
  const body = await response.json().catch(() => null);
  const data = body !== null && typeof body === "object" ? body.result?.data : undefined;
  if (!isAnswer(data)) return { status: "refused", why: "The host app gave an answer the graph cannot read." };
  return data;
}

/** Asks until the matching API has judged: while an answer says it is judging, tells `onJudging` and asks again with
 *  the same request 30 seconds later, as the conference API's contract asks. Gives null once the person has moved
 *  on to something else. */
export async function untilJudged(ask, { onJudging = () => {}, stillWanted = () => true, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  for (;;) {
    const answer = await ask();
    if (!stillWanted()) return null;
    if (answer.status !== "judging") return answer;
    onJudging(answer);
    await wait(30_000);
    if (!stillWanted()) return null;
  }
}
