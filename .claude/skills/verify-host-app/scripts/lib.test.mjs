import assert from "node:assert/strict";
import { test } from "node:test";

import { appFor, holdsSession, parseLook } from "./lib.mjs";

test("the host app, holding AMS's meeting, has its folder, port, name and conference id", () => {
  assert.deepEqual(appFor("ams"), {
    society: "ams",
    dir: "site",
    port: 3001,
    name: "AMS 2027 programme",
    conference: "ams-2027",
    schema: "ams2027",
    sampleTalk: "498388",
    owner: "owner@example.com",
  });
});

test("any society but AMS is refused", () => {
  assert.throws(() => appFor("agu"), /society must be ams/);
  assert.throws(() => appFor("gsa"), /society must be ams/);
});

test("a look names the society, the route and the evidence name, on a phone by default", () => {
  assert.deepEqual(parseLook(["ams", "/talks/493803", "talk"]), {
    app: appFor("ams"),
    route: "/talks/493803",
    name: "talk",
    device: "phone",
    signedIn: true,
    owner: false,
    steps: [],
  });
  assert.equal(parseLook(["ams", "/", "home", "--computer"]).device, "computer");
  assert.equal(parseLook(["ams", "/talks/493803", "gate", "--signed-out"]).signedIn, false);
  assert.equal(parseLook(["ams", "/matches", "paste", "--owner"]).owner, true);
});

test("steps run in the order given", () => {
  const look = parseLook([
    "ams", "/organiser/sessions/73193", "time",
    "--fill", "Room=350D",
    "--click", "button=Save session",
    "--press", "Escape",
  ]);
  assert.deepEqual(look.steps, [
    { fill: { label: "Room", text: "350D" } },
    { click: { role: "button", name: "Save session" } },
    { press: "Escape" },
  ]);
});

test("an expect step waits for a named element, so a look can fail", () => {
  assert.deepEqual(parseLook(["ams", "/talks/493803", "star", "--click", "button=Add to My Schedule", "--expect", "button=Remove from My Schedule"]).steps, [
    { click: { role: "button", name: "Add to My Schedule" } },
    { expect: { role: "button", name: "Remove from My Schedule" } },
  ]);
});

test("a click splits at the first equals sign, so names may hold one", () => {
  assert.deepEqual(parseLook(["ams", "/", "x", "--click", "link=a=b"]).steps, [{ click: { role: "link", name: "a=b" } }]);
});

test("bad looks are refused with the reason", () => {
  assert.throws(() => parseLook(["ams"]), /usage/);
  assert.throws(() => parseLook(["ams", "talks", "x"]), /route must start with \//);
  assert.throws(() => parseLook(["ams", "/", "Bad Name"]), /name must be lowercase/);
  assert.throws(() => parseLook(["ams", "/", "x", "--click", "Save"]), /--click takes role=name/);
  assert.throws(() => parseLook(["ams", "/", "x", "--wobble"]), /unknown option --wobble/);
});

test("a saved browser state holds a session only while it keeps the sign-in cookie", () => {
  const cookie = (name) => ({ name, value: "v", domain: "localhost", path: "/" });
  assert.equal(holdsSession({ cookies: [cookie("better-auth.session_token")], origins: [] }), true);
  assert.equal(holdsSession({ cookies: [], origins: [] }), false);
  assert.equal(holdsSession({ cookies: [cookie("other")], origins: [] }), false);
});
