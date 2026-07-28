import assert from "node:assert/strict";
import test from "node:test";
import { formatDate, formatNumber, formatPrice, formatVnd } from "../../../src/shared/lib/formatters.js";

test("formats valid numeric values and applies a fallback for invalid input", () => {
  assert.equal(formatNumber(1234567), "1.234.567");
  assert.equal(formatNumber("not-a-number", "N/A"), "N/A");
  assert.equal(formatVnd(1200, { suffix: "$", separator: " " }), "1.200 $");
});

test("returns unavailable labels for non-positive or invalid prices", () => {
  assert.equal(formatPrice(250000, { suffix: "VND", separator: " " }), "250.000 VND");
  assert.equal(formatPrice(0, { unavailableLabel: "Unavailable" }), "Unavailable");
  assert.equal(formatPrice("invalid", { unavailableLabel: "Unavailable" }), "Unavailable");
});

test("returns the configured fallback for missing or invalid dates", () => {
  assert.equal(formatDate(null, {}, "Unknown"), "Unknown");
  assert.equal(formatDate("not-a-date", {}, "Unknown"), "Unknown");
});
