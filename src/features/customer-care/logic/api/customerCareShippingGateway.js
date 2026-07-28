import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const customerCareShippingGateway = Object.freeze({
  createOrder: (orderId) =>
    apiResource.post(
      API_ENDPOINTS.shipping.createOrder(orderId),
      {},
    ),
  sendMockWebhook: (body) =>
    apiResource.post(API_ENDPOINTS.shipping.mockWebhook, body),
});
