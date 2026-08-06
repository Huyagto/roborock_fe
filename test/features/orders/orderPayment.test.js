import assert from "node:assert/strict";
import test from "node:test";

import {
  getOrderPaymentSummary,
} from "../../../src/features/orders/logic/utils/orderPayment.js";

test("summarizes a paid COD deposit and the amount due on delivery", () => {
  const summary = getOrderPaymentSummary({
    paymentMethod: "COD",
    totalAmount: 6_707_946,
    depositAmount: 335_397,
    codAmountDue: 6_372_549,
    depositStatus: "PAID",
    codDepositProvider: "VNPAY",
    payments: [
      {
        method: "VNPAY",
        purpose: "COD_DEPOSIT",
        amount: 335_397,
        status: "SUCCEEDED",
      },
    ],
  });

  assert.equal(summary.paymentMethodLabel, "Thanh toán khi nhận hàng (COD)");
  assert.equal(summary.depositProviderLabel, "VNPAY");
  assert.equal(summary.depositStatusLabel, "Đã thanh toán cọc");
  assert.equal(summary.paidDepositAmount, 335_397);
  assert.equal(summary.codAmountDue, 6_372_549);
  assert.equal(summary.amountOutstanding, 6_372_549);
});

test("reports no remaining COD collection after the balance is settled", () => {
  const summary = getOrderPaymentSummary({
    paymentMethod: "COD",
    totalAmount: 1_000_000,
    depositAmount: 100_000,
    codAmountDue: 900_000,
    depositStatus: "PAID",
    payments: [
      {
        method: "ZALOPAY",
        purpose: "COD_DEPOSIT",
        amount: 100_000,
        status: "SUCCEEDED",
      },
      {
        method: "COD",
        purpose: "COD_BALANCE",
        amount: 900_000,
        status: "SUCCEEDED",
      },
    ],
  });

  assert.equal(summary.depositProviderLabel, "ZaloPay");
  assert.equal(summary.paidAmount, 1_000_000);
  assert.equal(summary.codAmountDue, 0);
  assert.equal(summary.amountOutstanding, 0);
});

test("derives a COD deposit from legacy API payments without purpose", () => {
  const summary = getOrderPaymentSummary({
    paymentMethod: "COD",
    totalAmount: 6_707_946,
    payments: [
      {
        method: "VNPAY",
        amount: 335_397,
        status: "SUCCEEDED",
      },
    ],
  });

  assert.equal(summary.depositProviderLabel, "VNPAY");
  assert.equal(summary.paidDepositAmount, 335_397);
  assert.equal(summary.amountOutstanding, 6_372_549);
});

test("ignores a stale zero COD amount when a successful deposit exists", () => {
  const summary = getOrderPaymentSummary({
    paymentMethod: "COD",
    totalAmount: 6_707_946,
    depositAmount: 335_397,
    codAmountDue: 0,
    depositStatus: "PAID",
    payments: [
      {
        method: "VNPAY",
        purpose: "COD_DEPOSIT",
        amount: 335_397,
        status: "SUCCEEDED",
      },
    ],
  });

  assert.equal(summary.paidDepositAmount, 335_397);
  assert.equal(summary.amountOutstanding, 6_372_549);
});

test("summarizes a fully paid online order without COD fields", () => {
  const summary = getOrderPaymentSummary({
    paymentMethod: "VNPAY",
    totalAmount: 2_000_000,
    payments: [
      {
        method: "VNPAY",
        purpose: "SALE",
        amount: 2_000_000,
        status: "SUCCEEDED",
      },
    ],
  });

  assert.equal(summary.isCod, false);
  assert.equal(summary.paymentStatusLabel, "Đã thanh toán");
  assert.equal(summary.paidAmount, 2_000_000);
  assert.equal(summary.amountOutstanding, 0);
});
