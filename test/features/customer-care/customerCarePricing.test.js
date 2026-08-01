import assert from "node:assert/strict";
import test from "node:test";

import { getOnlineOrderPricing } from "../../../src/features/customer-care/logic/model/customerCarePresentation.js";

test("online order pricing derives line subtotal, VAT and shipping from the recorded total", () => {
  assert.deepEqual(getOnlineOrderPricing({
    items: [
      { price: 100000, quantity: 2 },
      { price: 50000, quantity: 1 },
    ],
    shippingFee: 30000,
    totalAmount: 305000,
  }), {
    subtotal: 250000,
    vat: 25000,
    shippingFee: 30000,
    total: 305000,
  });
});

test("online order pricing applies VAT 10% when a legacy order total omitted VAT", () => {
  assert.deepEqual(getOnlineOrderPricing({
    items: [{ price: 100000, quantity: 2 }],
    shippingFee: 30000,
    totalAmount: 230000,
  }), {
    subtotal: 200000,
    vat: 20000,
    shippingFee: 30000,
    total: 250000,
  });
});
