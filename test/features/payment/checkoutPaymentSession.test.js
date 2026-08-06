import assert from "node:assert/strict";
import test from "node:test";
import {
  clearCheckoutPaymentAttempt,
  readCheckoutPaymentAttempt,
  rememberCheckoutPaymentAttempt,
} from "../../../src/features/payment/logic/domain/checkoutPaymentSession.js";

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

test("keeps checkout data while the customer is at the payment provider", () => {
  const storage = createStorage();
  const checkout = {
    paymentMethod: "VNPAY",
    shipping: { name: "Customer", address: "1 Nguyen Hue" },
    items: [{ productId: 3, quantity: 2 }],
  };

  rememberCheckoutPaymentAttempt({
    attemptId: 21,
    provider: "VNPAY",
    checkout,
  }, storage);

  assert.deepEqual(readCheckoutPaymentAttempt(storage), {
    attemptId: "21",
    provider: "VNPAY",
    checkout,
  });

  clearCheckoutPaymentAttempt(storage);
  assert.equal(readCheckoutPaymentAttempt(storage), null);
});
