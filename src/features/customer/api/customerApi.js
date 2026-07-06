import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { normalizeListResponse } from "./responseUtils";

function normalizeList(data) {
  return normalizeListResponse(data);
}

function extractShippingFee(data) {
  if (typeof data === "number") return Number(data);
  if (!data || typeof data !== "object") return 0;

  const candidates = [
    data.total,
    data.fee,
    data.shippingFee,
    data.totalFee,
    data.service_fee,
    data.total_fee,
  ];
  const firstValid = candidates.find((value) => Number.isFinite(Number(value)));
  return firstValid != null ? Number(firstValid) : 0;
}

export const customerApi = {
  async listGhnProvinces() {
    return normalizeList(await apiResource.get(API_ENDPOINTS.shipping.ghnProvinces));
  },

  async listGhnDistricts(provinceId) {
    return normalizeList(await apiResource.get(API_ENDPOINTS.shipping.ghnDistricts, { query: { provinceId } }));
  },

  async listGhnWards(districtId) {
    return normalizeList(await apiResource.get(API_ENDPOINTS.shipping.ghnWards, { query: { districtId } }));
  },

  async getGhnShippingFee(params = {}) {
    const data = await apiResource.get(API_ENDPOINTS.shipping.ghnFee, {
      query: params,
    });
    return extractShippingFee(data);
  },

  async listProducts(params = {}) {
    const { view = "catalog", ...restParams } = params || {};
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.products, {
        query: { limit: 100, view, ...restParams },
      }),
    );
  },

  getProduct(slug) {
    return apiResource.get(API_ENDPOINTS.client.productDetail(slug));
  },

  async listCategories(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.categories, {
        query: { limit: 100, ...params },
      }),
    );
  },

  async listBanners(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.banners, {
        query: params,
      }),
    );
  },

  async listVideos(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.videos, {
        query: params,
      }),
    );
  },

  async getSection(sectionKey) {
    return apiResource.get(`${API_ENDPOINTS.client.pageSections}/${sectionKey}`);
  },

  async listSections(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.pageSections, {
        query: params,
      }),
    );
  },

  async listBranches(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.branches, {
        query: params,
      }),
    );
  },

  createOnlineOrder(body) {
    return apiResource.post(API_ENDPOINTS.client.orders, body);
  },

  createZaloPayPayment(body) {
    return apiResource.post(API_ENDPOINTS.payment.createZaloPay, body);
  },

  createVnpayPayment(body) {
    return apiResource.post(API_ENDPOINTS.payment.createVnpay, body);
  },

  getOnlineOrder(id) {
    return apiResource.get(API_ENDPOINTS.client.orderDetail(id));
  },

  async listOrders(params = {}) {
    const data = await apiResource.get(API_ENDPOINTS.client.orders, {
      query: { limit: 3, page: 1, ...params },
    });
    const items = normalizeListResponse(data);
    const total = Array.isArray(data) ? items.length : Number(data?.total ?? data?.meta?.total ?? items.length);
    return { items, total };
  },

  async listNotifications(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.notifications, {
        query: params,
      }),
    );
  },

  async listTickets(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.tickets, {
        query: params,
      }),
    );
  },

  markNotificationRead(id) {
    return apiResource.patch(API_ENDPOINTS.client.notificationRead(id), {});
  },

  createTicket(body) {
    return apiResource.post(API_ENDPOINTS.client.tickets, body);
  },
};
