import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { REPORTING_OPERATION_IDS } from "./reportingOperationIds";

export const reportingGateway = Object.freeze({
  getStaffSales: (params = {}) =>
    apiResource.get(
      buildApiOperationPath(REPORTING_OPERATION_IDS.getStaffSales),
      { query: params },
    ),
  getBranchPerformance: (params = {}) =>
    apiResource.get(
      buildApiOperationPath(
        REPORTING_OPERATION_IDS.getBranchPerformance,
      ),
      { query: params },
    ),
  getSlowMovingInventory: (params = {}) =>
    apiResource.get(
      buildApiOperationPath(
        REPORTING_OPERATION_IDS.getSlowMovingInventory,
      ),
      { query: params },
    ),
  getFaultyProducts: () =>
    apiResource.get(
      buildApiOperationPath(REPORTING_OPERATION_IDS.getFaultyProducts),
    ),
  listFaultyProductDecisionHistory: (params = {}) =>
    apiResource.get(
      buildApiOperationPath(
        REPORTING_OPERATION_IDS.listFaultyProductDecisionHistory,
      ),
      { query: params },
    ),
  getBodSummary: () =>
    apiResource.get(
      buildApiOperationPath(REPORTING_OPERATION_IDS.getBodSummary),
    ),
  sendBranchReport: (body) =>
    apiResource.post(
      buildApiOperationPath(REPORTING_OPERATION_IDS.sendBranchReport),
      body,
    ),
});
