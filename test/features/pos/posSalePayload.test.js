import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPaidPosSalePayload,
  getPosPaymentConfirmationMessage,
} from "../../../src/features/pos/logic/model/posModel.js";

test("POS completes cash, card, and bank-transfer sales immediately", () => {
  for (const paymentMethod of ["CASH", "CARD", "BANK_TRANSFER"]) {
    const payload = buildPaidPosSalePayload({
      branchId: 1,
      customerId: 2,
      paymentMethod,
      note: "",
      items: [{ productId: 3, quantity: 1, price: 100000 }],
    });

    assert.equal(payload.markAsPaid, true);
    assert.equal(payload.paymentMethod, paymentMethod);
  }
});

test("POS sale payload contains no frontend promotion fields", () => {
  const payload = buildPaidPosSalePayload({
    branchId: 1,
    paymentMethod: "CARD",
    items: [{ productId: 3, quantity: 1, price: 100000 }],
  });

  assert.equal("discountCode" in payload, false);
  assert.equal("discountType" in payload, false);
  assert.equal("discountValue" in payload, false);
  assert.equal("promoCode" in payload, false);
});

test("cash confirmation clearly reports the amount received", () => {
  const message = getPosPaymentConfirmationMessage("CASH", 450000);

  assert.equal(message, "Đã nhận 450.000 đ tiền mặt. Đơn hàng đã hoàn tất.");
});
