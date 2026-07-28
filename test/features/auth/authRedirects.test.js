import assert from "node:assert/strict";
import test from "node:test";
import {
  consumePostLoginRedirect,
  rememberPostLoginRedirect,
} from "../../../src/features/auth/logic/domain/postLoginRedirect.js";

function createStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.get(key) || null;
    },
    removeItem(key) {
      values.delete(key);
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("keeps the customer checkout intent until login completes", () => {
  const storage = createStorage();
  rememberPostLoginRedirect("/checkout", storage);

  const redirectPath = consumePostLoginRedirect(storage);
  assert.equal(redirectPath, "/checkout");
  assert.equal(consumePostLoginRedirect(storage), "");
});

test("does not remember unsafe external login redirects", () => {
  const storage = createStorage();
  rememberPostLoginRedirect("//example.com/checkout", storage);
  assert.equal(consumePostLoginRedirect(storage), "");
});
