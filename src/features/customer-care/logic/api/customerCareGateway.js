import {
  buildApiOperationPath,
} from "@/shared/api/generated/apiOperations";
import { apiResource } from "@/shared/api/resource";
import {
  CUSTOMER_CARE_OPERATION_IDS,
} from "./customerCareOperationIds";

const operationPath = (operationId, params) =>
  buildApiOperationPath(operationId, params);

export const customerCareGateway = Object.freeze({
  listOnlineOrders: (params = {}) =>
    apiResource.get(
      operationPath(
        CUSTOMER_CARE_OPERATION_IDS.listOnlineOrders,
      ),
      { query: params },
    ),
  updateOnlineOrderStatus: (id, body) =>
    apiResource.patch(
      operationPath(
        CUSTOMER_CARE_OPERATION_IDS.updateOnlineOrderStatus,
        { id },
      ),
      body,
    ),
  updateOnlineOrderDetails: (id, body) =>
    apiResource.patch(
      operationPath(
        CUSTOMER_CARE_OPERATION_IDS.updateOnlineOrderDetails,
        { id },
      ),
      body,
    ),
  listCustomers: (params = {}) =>
    apiResource.get(
      operationPath(CUSTOMER_CARE_OPERATION_IDS.listCustomers),
      { query: params },
    ),
  createCustomer: (body) =>
    apiResource.post(
      operationPath(CUSTOMER_CARE_OPERATION_IDS.createCustomer),
      body,
    ),
  updateCustomer: (id, body) =>
    apiResource.patch(
      operationPath(
        CUSTOMER_CARE_OPERATION_IDS.updateCustomer,
        { id },
      ),
      body,
    ),
  getCustomerHistory: (id) =>
    apiResource.get(
      operationPath(
        CUSTOMER_CARE_OPERATION_IDS.getCustomerHistory,
        { id },
      ),
    ),
  listCustomerTickets: (params = {}) =>
    apiResource.get(
      operationPath(CUSTOMER_CARE_OPERATION_IDS.listTickets),
      { query: params },
    ),
  createCustomerTicket: (body) =>
    apiResource.post(
      operationPath(CUSTOMER_CARE_OPERATION_IDS.createTicket),
      body,
    ),
  updateCustomerTicketStatus: (id, body) =>
    apiResource.patch(
      operationPath(
        CUSTOMER_CARE_OPERATION_IDS.updateTicketStatus,
        { id },
      ),
      body,
    ),
});
