import assert from "node:assert/strict";
import test from "node:test";

import {
  normalizeContentSectionKey,
} from "../../../src/features/content/logic/model/contentSectionKey.js";

test("content section keys are trimmed before building a contract path", () => {
  assert.equal(
    normalizeContentSectionKey("  introduce.hero  "),
    "introduce.hero",
  );
});

test("missing content section keys stay disabled", () => {
  assert.equal(normalizeContentSectionKey(), "");
  assert.equal(normalizeContentSectionKey(null), "");
  assert.equal(normalizeContentSectionKey("   "), "");
});
