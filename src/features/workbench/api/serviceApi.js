import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const serviceApi = {
  listOnlineOrders: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.onlineOrders, { query: params }),
  updateOnlineOrderStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.onlineOrderStatus(id), body),
  updateOnlineOrderDetails: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.onlineOrderDetails(id), body),
  createShippingOrder: (id) => apiResource.post(API_ENDPOINTS.shipping.createOrder(id), {}),
  sendMockShippingWebhook: (body) => apiResource.post(API_ENDPOINTS.shipping.mockWebhook, body),
  listCustomers: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.customers, { query: params }),
  createCustomer: (body) => apiResource.post(API_ENDPOINTS.workbench.customers, body),
  updateCustomer: (id, body) => apiResource.patch(`${API_ENDPOINTS.workbench.customers}/${id}`, body),
  getCustomerHistory: (id) => apiResource.get(API_ENDPOINTS.workbench.customerHistory(id)),
  listCustomerTickets: (params = {}) => apiResource.get(API_ENDPOINTS.workbench.customerTickets, { query: params }),
  createCustomerTicket: (body) => apiResource.post(API_ENDPOINTS.workbench.customerTickets, body),
  updateCustomerTicketStatus: (id, body) => apiResource.patch(API_ENDPOINTS.workbench.customerTicketStatus(id), body),
};
