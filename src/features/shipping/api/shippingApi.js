import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export const shippingApi = {
  listMockOrders() {
    return apiResource.get(API_ENDPOINTS.shipping.mockOrders, {
      cache: "no-store",
      disableCache: true,
      disableDedupe: true,
    });
  },

  completeMockOrder(id) {
    return apiResource.post(API_ENDPOINTS.shipping.completeMockOrder(id), {});
  },
};
