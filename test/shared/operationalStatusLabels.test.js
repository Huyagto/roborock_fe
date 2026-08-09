import assert from "node:assert/strict";
import test from "node:test";

import {
  getInventoryAllocationStatusLabel,
  getInventoryTransactionTypeLabel,
  getStocktakingItemStatusLabel,
  getStocktakingStatusLabel,
  getTransferStatusLabel,
} from "../../src/shared/lib/operationalStatusLabels.js";
import { getProcurementStatusLabel } from "../../src/features/procurement/logic/model/procurementLabels.js";

test("inventory transaction types have Vietnamese labels", () => {
  const types = [
    "GOODS_RECEIPT", "POS_SALE", "ONLINE_SALE", "TRANSFER_OUT", "TRANSFER_IN",
    "TRANSFER_LOSS", "TRANSFER_FOUND", "TRANSFER_RETURN", "CUSTOMER_RETURN_RECEIPT",
    "SUPPLIER_RETURN", "STOCKTAKE_ADJUSTMENT", "FAULTY_QUARANTINE", "FAULTY_RELEASE",
    "WARRANTY_REPLACEMENT_OUT",
  ];

  types.forEach((type) => assert.doesNotMatch(getInventoryTransactionTypeLabel(type), /_/));
});

test("warehouse workflow statuses have Vietnamese labels", () => {
  const labelGroups = [
    [getStocktakingStatusLabel, ["DRAFT", "COUNTING", "SUBMITTED", "STORE_REVIEWING", "RECOUNT_REQUIRED", "CONFIRMED", "POSTED", "REJECTED"]],
    [getStocktakingItemStatusLabel, ["UNCHECKED", "MATCHED", "DISCREPANCY", "RECOUNT_REQUIRED", "ADJUSTED"]],
    [getTransferStatusLabel, ["WAITING_SOURCE_SUPERVISOR", "WAITING_SOURCE_WAREHOUSE", "PENDING", "APPROVED", "SOURCE_WAREHOUSE_PICKING", "PARTIALLY_DISPATCHED", "DISPATCHED", "IN_TRANSIT", "DESTINATION_RECEIVING", "PARTIALLY_RECEIVED", "DISCREPANCY_REPORTED", "REJECTED", "COMPLETED", "CANCELLED"]],
    [getProcurementStatusLabel, ["PENDING_SUPERVISOR_APPROVAL", "SUPERVISOR_APPROVED", "OPS_REVIEWING", "WAITING_BOD_APPROVAL", "BOD_APPROVED", "WAITING_SUPERVISOR_RECEIPT", "WAITING_WAREHOUSE_RECEIPT", "REJECTED", "COMPLETED", "CANCELLED"]],
    [getInventoryAllocationStatusLabel, ["CONFIRMED", "CANCELLED", "CONSUMED", "RELEASED"]],
  ];

  labelGroups.forEach(([getLabel, statuses]) => {
    statuses.forEach((status) => assert.doesNotMatch(getLabel(status), /_/));
  });
});
