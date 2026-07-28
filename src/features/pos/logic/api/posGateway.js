import {
  buildApiOperationPath,
} from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import { POS_OPERATION_IDS } from "./posOperationIds";

const operationPath = (operationId, params) =>
  buildApiOperationPath(operationId, params);

export const posGateway = Object.freeze({
  listPosOrders: (params = {}) =>
    apiResource.get(
      operationPath(POS_OPERATION_IDS.listOrders),
      { query: params },
    ),
  createPosSale: (body) =>
    apiResource.post(
      operationPath(POS_OPERATION_IDS.createSale),
      body,
    ),
  updatePosOrderStatus: (id, body) =>
    apiResource.patch(
      operationPath(POS_OPERATION_IDS.updateOrderStatus, { id }),
      body,
    ),
  cancelPosOrder: (id, body = {}) =>
    apiResource.post(
      operationPath(POS_OPERATION_IDS.cancelOrder, { id }),
      body,
    ),
  getPosOrderInvoice: (id) =>
    apiResource.get(
      operationPath(POS_OPERATION_IDS.getOrderInvoice, { id }),
    ),
  getPosOrderInvoiceExportPath: (id, format = "pdf") => {
    const path = operationPath(
      POS_OPERATION_IDS.exportOrderInvoice,
      { id },
    );
    return `${path}?format=${encodeURIComponent(format)}`;
  },
});
