import {
  buildApiOperationPath,
} from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { uploadInventoryEvidenceImage } from "@/shared/api/inventoryEvidence";
import {
  INVENTORY_OPERATION_IDS,
} from "./inventoryOperationIds";

const operationPath = (operationId, params) =>
  buildApiOperationPath(operationId, params);

export const inventoryGateway = Object.freeze({
  uploadInventoryEvidenceImage,
  listWarehouses: () =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.listWarehouses),
    ),
  listInventory: (params = {}) =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.listInventory),
      { query: params },
    ),
  listInventoryHistory: (params = {}) =>
    apiResource.get(
      operationPath(
        INVENTORY_OPERATION_IDS.listInventoryHistory,
      ),
      { query: params },
    ),
  listLowStockAlerts: (params = {}) =>
    apiResource.get(
      operationPath(
        INVENTORY_OPERATION_IDS.listLowStockAlerts,
      ),
      { query: params },
    ),
  listInventoryAllocations: (params = {}) =>
    apiResource.get(
      operationPath(
        INVENTORY_OPERATION_IDS.listInventoryAllocations,
      ),
      { query: params },
    ),
  actOnInventoryAllocation: (id, body) =>
    apiResource.post(
      operationPath(
        INVENTORY_OPERATION_IDS.actOnInventoryAllocation,
        { id },
      ),
      body,
    ),
  listImportReceipts: () =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.listImportReceipts),
    ),
  listStocktakings: (params = {}) =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.listStocktakings),
      { query: params },
    ),
  createStocktaking: (body) =>
    apiResource.post(
      operationPath(INVENTORY_OPERATION_IDS.createStocktaking),
      body,
    ),
  getStocktaking: (id) =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.getStocktaking, { id }),
    ),
  listStocktakingItems: (id, params = {}) =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.listStocktakingItems, { id }),
      { query: params },
    ),
  saveStocktakingItems: (id, body) =>
    apiResource.patch(
      operationPath(INVENTORY_OPERATION_IDS.saveStocktakingItems, { id }),
      body,
    ),
  updateStocktakingStatus: (id, body) =>
    apiResource.patch(
      operationPath(
        INVENTORY_OPERATION_IDS.updateStocktakingStatus,
        { id },
      ),
      body,
    ),
  listFaultyProducts: (params = {}) =>
    apiResource.get(
      operationPath(INVENTORY_OPERATION_IDS.listFaultyProducts),
      { query: params },
    ),
  createFaultyProduct: (body) =>
    apiResource.post(
      operationPath(INVENTORY_OPERATION_IDS.createFaultyProduct),
      body,
    ),
  updateFaultyStatus: (id, body) =>
    apiResource.patch(
      operationPath(
        INVENTORY_OPERATION_IDS.updateFaultyStatus,
        { id },
      ),
      body,
    ),
  escalateFaultyProduct: (body) =>
    apiResource.post(
      operationPath(
        INVENTORY_OPERATION_IDS.escalateFaultyProduct,
      ),
      body,
    ),
  listStocktakingDiscrepancies: () =>
    apiResource.get(
      operationPath(
        INVENTORY_OPERATION_IDS.listStocktakingDiscrepancies,
      ),
    ),
  reportStocktakingDiscrepancy: (id, body) =>
    apiResource.post(
      operationPath(
        INVENTORY_OPERATION_IDS.reportStocktakingDiscrepancy,
        { id },
      ),
      body,
    ),
  reviewStocktakingDiscrepancy: (id, body) =>
    apiResource.patch(
      operationPath(
        INVENTORY_OPERATION_IDS.reviewStocktakingDiscrepancy,
        { id },
      ),
      body,
    ),
  listWarehousePickRequests: () =>
    apiResource.get(
      operationPath(
        INVENTORY_OPERATION_IDS.listWarehousePickRequests,
      ),
    ),
  completeWarehousePickRequest: (type, id, body) =>
    apiResource.patch(
      operationPath(
        INVENTORY_OPERATION_IDS.completeWarehousePickRequest,
        { type, id },
      ),
      body,
    ),
  rejectWarehousePickRequest: (type, id, body) =>
    apiResource.patch(
      operationPath(
        INVENTORY_OPERATION_IDS.rejectWarehousePickRequest,
        { type, id },
      ),
      body,
    ),
});
