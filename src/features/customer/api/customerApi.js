import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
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

  async listProducts(params = {}) {
    const { view = "catalog", ...restParams } = params || {};
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.products, {
        query: { limit: 100, view, ...restParams },
      })
    );
  },

  getProduct(slug) {
    return apiResource.get(API_ENDPOINTS.client.productDetail(slug));
  },

  async listCategories(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.categories, {
        query: { limit: 100, ...params },
      })
    );
  },

  async listBanners(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.banners, {
        query: params,
      })
    );
  },

  async listVideos(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.videos, {
        query: params,
      })
    );
  },

  async getSection(sectionKey) {
    return apiResource.get(`${API_ENDPOINTS.client.pageSections}/${sectionKey}`);
  },

  async listSections(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.pageSections, {
        query: params,
      })
    );
  },

  async listBranches(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.branches, {
        query: params,
      })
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
    const items = normalizeList(data);
    const total = Array.isArray(data) ? items.length : Number(data?.total ?? data?.meta?.total ?? items.length);
    return { items, total };
  },

  async listNotifications(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.notifications, {
        query: params,
      })
    );
  },

  async listTickets(params = {}) {
    return normalizeList(
      await apiResource.get(API_ENDPOINTS.client.tickets, {
        query: params,
      })
    );
  },

  markNotificationRead(id) {
    return apiResource.patch(API_ENDPOINTS.client.notificationRead(id), {});
  },

  createTicket(body) {
    return apiResource.post(API_ENDPOINTS.client.tickets, body);
  },
};
