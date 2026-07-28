import assert from "node:assert/strict";
import test from "node:test";
import { getPagedRows } from "../../../src/shared/lib/pagination.js";

test("returns the requested page without mutating its source rows", () => {
  const rows = ["first", "second", "third", "fourth", "fifth"];

  assert.deepEqual(getPagedRows(rows, 2, 2), ["third", "fourth"]);
  assert.deepEqual(rows, ["first", "second", "third", "fourth", "fifth"]);
});

test("returns a partial final page and an empty page past the result set", () => {
  const rows = [1, 2, 3, 4, 5];

  assert.deepEqual(getPagedRows(rows, 3, 2), [5]);
  assert.deepEqual(getPagedRows(rows, 4, 2), []);
});
