import {
  buildApiOperationPath,
} from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import {
  PROCUREMENT_OPERATION_IDS,
} from "./procurementOperationIds";

const operationPath = (operationId, params) =>
  buildApiOperationPath(operationId, params);

export const procurementGateway = Object.freeze({
  listProcurementRequests: (params = {}) =>
    apiResource.get(
      operationPath(PROCUREMENT_OPERATION_IDS.listRequests),
      { query: params },
    ),
  getProcurementRequest: (id) =>
    apiResource.get(
      operationPath(
        PROCUREMENT_OPERATION_IDS.getRequestById,
        { id },
      ),
    ),
  createProcurementRequest: (body) =>
    apiResource.post(
      operationPath(PROCUREMENT_OPERATION_IDS.createRequest),
      body,
    ),
  updateProcurementRequestStatus: (id, body) =>
    apiResource.patch(
      operationPath(
        PROCUREMENT_OPERATION_IDS.updateRequestStatus,
        { id },
      ),
      body,
    ),
  getProcurementRequestSourceOptions: (id) =>
    apiResource.get(
      operationPath(
        PROCUREMENT_OPERATION_IDS.listRequestSourceOptions,
        { id },
      ),
    ),
  createProcurementInternalTransfer: (id, body) =>
    apiResource.post(
      operationPath(
        PROCUREMENT_OPERATION_IDS.createInternalTransfer,
        { id },
      ),
      body,
    ),
  listProcurementApprovalHistory: (params = {}) =>
    apiResource.get(
      operationPath(
        PROCUREMENT_OPERATION_IDS.listApprovalHistory,
      ),
      { query: params },
    ),
});
