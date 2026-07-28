import assert from "node:assert/strict";
import test from "node:test";
import {
  formatSupportDate,
  getSupportPageRange,
} from "../../../../src/features/customer/support/support-page/utils/supportPageUtils.js";

test("support pagination reports empty and partial page ranges correctly", () => {
  assert.deepEqual(getSupportPageRange(1, 0), { start: 0, end: 0 });
  assert.deepEqual(getSupportPageRange(3, 27), { start: 21, end: 27 });
});

test("support date formatting keeps the unavailable fallback", () => {
  assert.equal(formatSupportDate(null), "—");
});
