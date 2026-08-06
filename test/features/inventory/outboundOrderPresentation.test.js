import assert from "node:assert/strict";
import test from "node:test";

import {
  getOutboundOrderPricing,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  parseOrderShippingAddress,
} from "../../../src/features/inventory/logic/outboundOrderPresentation.js";

test("outbound order pricing preserves legacy totals without VAT", () => {
  assert.deepEqual(getOutboundOrderPricing({
    items: [{ price: 500000, quantity: 2 }],
    shippingFee: 30000,
    totalAmount: 1030000,
  }), {
    subtotal: 1000000,
    vat: 0,
    shippingFee: 30000,
    total: 1030000,
  });
});

test("outbound order pricing derives VAT from the recorded paid total", () => {
  assert.deepEqual(getOutboundOrderPricing({
    items: [{ price: 500000, quantity: 2 }],
    shippingFee: 30000,
    totalAmount: 1130000,
  }), {
    subtotal: 1000000,
    vat: 100000,
    shippingFee: 30000,
    total: 1130000,
  });
});

test("outbound order details parse delivery and payment labels", () => {
  assert.deepEqual(
    parseOrderShippingAddress(
      "Nguyen Van A | 0900000000 | customer@example.com | 1 Nguyen Hue, Quan 1",
    ),
    {
      name: "Nguyen Van A",
      phone: "0900000000",
      email: "customer@example.com",
      address: "1 Nguyen Hue, Quan 1",
    },
  );
  assert.equal(getPaymentMethodLabel("VNPAY"), "VNPay");
  assert.equal(getPaymentStatusLabel("SUCCEEDED", "VNPAY"), "Đã thanh toán");
});
