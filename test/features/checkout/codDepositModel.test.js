import assert from "node:assert/strict";
import test from "node:test";
import { getCodDeposit } from "../../../src/features/checkout/logic/checkout-page/codDepositModel.js";

test("COD deposit preview matches backend tier boundaries", () => {
  assert.deepEqual(getCodDeposit(150000), { depositAmount: 150000, codAmountDue: 0 });
  assert.deepEqual(getCodDeposit(4999999), { depositAmount: 200000, codAmountDue: 4799999 });
  assert.deepEqual(getCodDeposit(5000000), { depositAmount: 250000, codAmountDue: 4750000 });
  assert.deepEqual(getCodDeposit(15000000), { depositAmount: 750000, codAmountDue: 14250000 });
  assert.deepEqual(getCodDeposit(15000001), { depositAmount: 1500000, codAmountDue: 13500001 });
});
