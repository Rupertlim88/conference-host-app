import assert from "node:assert/strict";
import { test } from "node:test";

import { askHost, untilJudged } from "../ask.mjs";

const graph = {
  abstract: { id: "T1", title: "Hail", text: "Hail." },
  talks: 3,
  matches: [{ id: "T2", title: "Radar", text: "Radar.", kind: "core", score: 0.8, shared: ["technique"], why: { abstractSide: "a", talkSide: "b" } }],
};
const ready = { status: "ready", askers: [{ id: "T1", title: "Hail" }], graph };

/** A host that answers every request with this status and body, recording each request it gets. */
function host(status, body, seen = []) {
  return async (url, init = {}) => {
    seen.push({ url, method: init.method ?? "GET", body: init.body ?? null });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  };
}

test("asks for an abstract's graph through the host app's own tRPC query, with its input in the address", async () => {
  const seen = [];
  const answer = await askHost("graph.view", { abstract: "T1" }, { fetcher: host(200, { result: { data: ready } }, seen) });
  assert.deepEqual(answer, ready);
  assert.deepEqual(seen, [{ url: "/api/trpc/graph.view?input=%7B%22abstract%22%3A%22T1%22%7D", method: "GET", body: null }]);
});

test("sends a pasted abstract in the body of a tRPC mutation, never in the address", async () => {
  const seen = [];
  const pasted = { title: "Ozone", text: "Ozone after storms." };
  await askHost("graph.fromText", pasted, { mutation: true, fetcher: host(200, { result: { data: { status: "judging" } } }, seen) });
  assert.deepEqual(seen, [{ url: "/api/trpc/graph.fromText", method: "POST", body: JSON.stringify(pasted) }]);
  assert.doesNotMatch(seen[0].url, /Ozone/);
});

test("passes on each answer the host can give, once its form is checked", async () => {
  for (const data of [
    { status: "judging" },
    { status: "unavailable" },
    { status: "empty" },
    { status: "unknown" },
    { status: "empty", conferences: [{ id: "ams-2027", name: "AMS 2027 Annual Meeting" }] },
    { status: "judging", abstract: { id: "P2", title: "Neanderthal woodworking" } },
    { status: "judging", askers: ready.askers, abstract: ready.askers[0] },
  ]) {
    assert.deepEqual(await askHost("graph.view", {}, { fetcher: host(200, { result: { data } }) }), data);
  }
});

test("a lapsed sign-in, a refusal, an unreachable host or an answer that is not one is reported, never drawn", async () => {
  const signedOut = await askHost("graph.view", {}, { fetcher: host(401, { error: { message: "Sign in to see the programme." } }) });
  assert.deepEqual(signedOut, { status: "refused", why: "Your sign-in has lapsed. Sign in again to use the graph." });

  const unreadable = { status: "refused", why: "The host app gave an answer the graph cannot read." };
  const failed = await askHost("graph.view", {}, { fetcher: host(500, { error: { message: "Something went wrong" } }) });
  assert.deepEqual(failed, { status: "refused", why: "The host app could not answer (status 500)." });
  assert.deepEqual(await askHost("graph.view", {}, { fetcher: host(200, "not json") }), unreadable);
  assert.deepEqual(await askHost("graph.view", {}, { fetcher: host(200, { result: { data: { status: "drawn" } } }) }), unreadable);
  const broken = { ...ready, graph: { ...graph, matches: [{ id: "T2" }] } };
  assert.deepEqual(await askHost("graph.view", {}, { fetcher: host(200, { result: { data: broken } }) }), unreadable);
  for (const data of [{ status: "lacking", whatIsMissing: "No method." }, { status: "empty", conferences: [{ id: 1 }] }, { status: "empty", conferences: "ams-2027" }]) {
    assert.deepEqual(await askHost("graph.view", {}, { fetcher: host(200, { result: { data } }) }), unreadable);
  }

  const offline = async () => {
    throw new TypeError("Failed to fetch");
  };
  assert.deepEqual(await askHost("graph.view", {}, { fetcher: offline }), { status: "refused", why: "The host app could not be reached." });
});

test("while the matching API is judging, asks again with the same request every 30 seconds, and stops once it has judged", async () => {
  const answers = [{ status: "judging" }, { status: "judging" }, ready];
  const waits = [];
  let waited = 0;
  const answer = await untilJudged(async () => answers.shift(), {
    onJudging: () => waited++,
    wait: async (ms) => waits.push(ms),
  });
  assert.deepEqual(answer, ready);
  assert.deepEqual(waits, [30_000, 30_000]);
  assert.equal(waited, 2);
});

test("stops asking, and gives nothing, once the person has moved on to something else", async () => {
  let asks = 0;
  let wanted = true;
  const answer = await untilJudged(
    async () => {
      asks++;
      return { status: "judging" };
    },
    { stillWanted: () => wanted, wait: async () => (wanted = false) },
  );
  assert.equal(answer, null);
  assert.equal(asks, 1);
});
