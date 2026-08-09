import { buildApiOperationPath } from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { uploadInventoryEvidenceImage } from "@/shared/api/inventoryEvidence";
import { TRANSFERS_OPERATION_IDS } from "./transfersOperationIds";

export const transfersGateway = Object.freeze({
  uploadInventoryEvidenceImage,
  list: (params = {}) =>
    apiResource.get(
      buildApiOperationPath(TRANSFERS_OPERATION_IDS.list),
      { query: params },
    ),
  getById: (id) =>
    apiResource.get(
      buildApiOperationPath(
        TRANSFERS_OPERATION_IDS.getById,
        { id },
      ),
    ),
  create: (body) =>
    apiResource.post(
      buildApiOperationPath(TRANSFERS_OPERATION_IDS.create),
      body,
    ),
  updateStatus: (id, body) =>
    apiResource.patch(
      buildApiOperationPath(
        TRANSFERS_OPERATION_IDS.updateStatus,
        { id },
      ),
      body,
    ),
  listReceiverOptions: (id) =>
    apiResource.get(
      buildApiOperationPath(
        TRANSFERS_OPERATION_IDS.listReceiverOptions,
        { id },
      ),
    ),
  assignReceiver: (id, body) =>
    apiResource.patch(
      buildApiOperationPath(
        TRANSFERS_OPERATION_IDS.assignReceiver,
        { id },
      ),
      body,
    ),
  resolveDiscrepancy: (id, discrepancyId, body) =>
    apiResource.post(
      buildApiOperationPath(
        TRANSFERS_OPERATION_IDS.resolveDiscrepancy,
        { id, discrepancyId },
      ),
      body,
    ),
});
