import assert from "node:assert/strict";
import { test } from "node:test";

import { abstractInAddress, cleanText } from "../choose.mjs";

test("the page opens on the abstract its address names, and only on a plain talk id", () => {
  assert.equal(abstractInAddress("?abstract=498388"), "498388");
  assert.equal(abstractInAddress(""), undefined);
  assert.equal(abstractInAddress("?abstract=../../etc"), undefined);
  assert.equal(abstractInAddress("?abstract="), undefined);
});

test("a pasted abstract's control characters, such as a PDF's page breaks, become spaces, and its ends are trimmed", () => {
  assert.equal(cleanText("  Ozone\fafter\u0000storms.\n\tNext line.  "), "Ozone after storms.\n\tNext line.");
  assert.equal(cleanText("﻿Ozone\u0085"), "Ozone");
});
