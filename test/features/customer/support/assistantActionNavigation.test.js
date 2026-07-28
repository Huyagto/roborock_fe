import assert from "node:assert/strict";
import test from "node:test";

import { getProductActionHref } from "../../../../src/features/customer/support/customer-ai-assistant-widget/assistantActionNavigation.js";

test("product recommendation action opens its verified internal product route", () => {
  assert.equal(
    getProductActionHref({
      id: "view-product-19",
      value: "/products/robot-hut-bui/roborock-q7-pro-max-plus",
    }),
    "/products/robot-hut-bui/roborock-q7-pro-max-plus",
  );
});

test("product action navigation rejects external and malformed routes", () => {
  assert.equal(getProductActionHref({ id: "view-product-19", value: "https://example.com" }), null);
  assert.equal(getProductActionHref({ id: "view-product-19", value: "/products/robot-hut-bui" }), null);
  assert.equal(getProductActionHref({ id: "site-help", value: "/products/robot-hut-bui/roborock-q7" }), null);
});
