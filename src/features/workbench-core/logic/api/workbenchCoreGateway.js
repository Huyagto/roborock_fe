import {
  buildApiOperationPath,
} from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import {
  normalizeListResponse,
} from "@/shared/api/response";
import {
  WORKBENCH_CORE_OPERATION_IDS,
} from "./workbenchCoreOperationIds";

const operationPath = (operationId, params) =>
  buildApiOperationPath(operationId, params);

export const workbenchCoreGateway = Object.freeze({
  getOverview: () =>
    apiResource.get(
      operationPath(
        WORKBENCH_CORE_OPERATION_IDS.getOverview,
      ),
    ),
  listBranches: async () =>
    normalizeListResponse(
      await apiResource.get(
        operationPath(
          WORKBENCH_CORE_OPERATION_IDS.listBranches,
        ),
      ),
    ),
  listNotifications: (params = {}) =>
    apiResource.get(
      operationPath(
        WORKBENCH_CORE_OPERATION_IDS.listNotifications,
      ),
      { query: params },
    ),
  markNotificationRead: (id) =>
    apiResource.patch(
      operationPath(
        WORKBENCH_CORE_OPERATION_IDS.markNotificationRead,
        { id },
      ),
      {},
    ),
  markAllNotificationsRead: () =>
    apiResource.patch(
      operationPath(
        WORKBENCH_CORE_OPERATION_IDS
          .markAllNotificationsRead,
      ),
      {},
    ),
});
