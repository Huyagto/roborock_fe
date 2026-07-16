import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { onlineOrderRequestSchema, paymentRequestSchema, ticketRequestSchema } from "./customerSchemas";
import { normalizeListResponse } from "./responseUtils";

const PUBLIC_LOCATION_API_BASE = "https://provinces.open-api.vn/api/v1";
const PUBLIC_LOCATION_API_V2_BASE = "https://provinces.open-api.vn/api/v2";

function normalizeList(data) {
  return normalizeListResponse(data);
}

function extractOrderItems(data) {
  const candidates = [
    data,
    data?.items,
    data?.orders,
    data?.data,
    data?.data?.items,
    data?.data?.orders,
    data?.result?.items,
    data?.result?.orders,
    data?.payload?.items,
    data?.payload?.orders,
  ];

  const matched = candidates.find((value) => Array.isArray(value));
  return matched || [];
}

function extractOrderTotal(data, items) {
  if (Array.isArray(data)) return items.length;

  const candidates = [
    data?.total,
    data?.meta?.total,
    data?.pagination?.total,
    data?.data?.total,
    data?.data?.meta?.total,
    data?.result?.total,
    data?.payload?.total,
  ];

  const matched = candidates.find((value) => Number.isFinite(Number(value)));
  return matched != null ? Number(matched) : items.length;
}

async function fetchPublicLocation(path) {
  const response = await fetch(`${PUBLIC_LOCATION_API_BASE}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Public location API failed with status ${response.status}`);
  }

  return response.json();
}

async function fetchAdministrativeLocation(path) {
  const response = await fetch(`${PUBLIC_LOCATION_API_V2_BASE}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Administrative location API failed with status ${response.status}`);
  }

  return response.json();
}

async function listPublicProvinces() {
  const data = await fetchPublicLocation("/p/");
  const rows = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    provinceId: Number(row.code),
    provinceName: row.name,
  }));
}

async function listPublicDistricts(provinceId) {
  const data = await fetchPublicLocation(`/p/${Number(provinceId)}?depth=2`);
  const rows = Array.isArray(data?.districts) ? data.districts : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    districtId: Number(row.code),
    districtName: row.name,
    provinceId: Number(row.province_code ?? provinceId),
  }));
}

async function listPublicWards(districtId) {
  const data = await fetchPublicLocation(`/d/${Number(districtId)}?depth=2`);
  const rows = Array.isArray(data?.wards) ? data.wards : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    wardCode: String(row.code),
    wardName: row.name,
    districtId: Number(row.district_code ?? districtId),
  }));
}

async function listAdministrativeProvinces() {
  const data = await fetchAdministrativeLocation("/p/");
  const rows = Array.isArray(data) ? data : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    provinceId: Number(row.code),
    provinceName: row.name,
  }));
}

async function listAdministrativeWards(provinceId) {
  const data = await fetchAdministrativeLocation(`/p/${Number(provinceId)}?depth=2`);
  const rows = Array.isArray(data?.wards) ? data.wards : [];
  return rows.map((row) => ({
    code: String(row.code),
    name: row.name,
    wardCode: String(row.code),
    wardName: row.name,
    provinceId: Number(row.province_code ?? provinceId),
  }));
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
  async listAdministrativeProvinces() {
    return listAdministrativeProvinces();
  },

  async listAdministrativeWards(provinceId) {
    return listAdministrativeWards(provinceId);
  },

  async listGhnProvinces() {
    try {
      return normalizeList(await apiResource.get(API_ENDPOINTS.shipping.ghnProvinces));
    } catch {
      return listPublicProvinces();
    }
  },

  async listGhnDistricts(provinceId) {
    try {
      return normalizeList(await apiResource.get(API_ENDPOINTS.shipping.ghnDistricts, { query: { provinceId } }));
    } catch {
      return listPublicDistricts(provinceId);
    }
  },

  async listGhnWards(districtId) {
    try {
      return normalizeList(await apiResource.get(API_ENDPOINTS.shipping.ghnWards, { query: { districtId } }));
    } catch {
      return listPublicWards(districtId);
    }
  },

  async getGhnShippingFee(params = {}) {
    const data = await apiResource.post(API_ENDPOINTS.shipping.ghnFee, params);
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
    return apiResource.get(`${API_ENDPOINTS.client.pageSections}/${sectionKey}`, {
      cache: "no-store",
      disableCache: true,
    });
  },

  async listSections(params = {}) {
    return normalizeListResponse(
      await apiResource.get(API_ENDPOINTS.client.pageSections, {
        query: params,
        cache: "no-store",
        disableCache: true,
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
    return apiResource.post(API_ENDPOINTS.client.orders, body, { requestSchema: onlineOrderRequestSchema });
  },

  createZaloPayPayment(body) {
    return apiResource.post(API_ENDPOINTS.payment.createZaloPay, body, {
      requestSchema: paymentRequestSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    });
  },

  createVnpayPayment(body) {
    return apiResource.post(API_ENDPOINTS.payment.createVnpay, body, {
      requestSchema: paymentRequestSchema,
      headers: { "Idempotency-Key": crypto.randomUUID() },
    });
  },

  getOnlineOrder(id) {
    return apiResource.get(API_ENDPOINTS.client.orderDetail(id));
  },

  async listOrders(params = {}) {
    const data = await apiResource.get(API_ENDPOINTS.client.orders, {
      query: { limit: 20, page: 1, ...params },
    });
    const items = extractOrderItems(data);
    const total = extractOrderTotal(data, items);
    return { items, total };
  },

  async listNotifications(params = {}) {
    const data = await apiResource.get(API_ENDPOINTS.client.notifications, { query: params });
    if (Array.isArray(data)) {
      return { items: data, pagination: { page: 1, limit: data.length, total: data.length, totalPages: 1 }, unreadCount: data.filter((item) => !item.isRead).length };
    }
    return data;
  },

  async listTickets(params = {}) {
    const data = await apiResource.get(API_ENDPOINTS.client.tickets, {
      query: params,
    });
    const items = extractOrderItems(data);
    const total = extractOrderTotal(data, items);
    return { ...data, items, total: data?.pagination?.total ?? total };
  },

  getTicket(reference) {
    return apiResource.get(API_ENDPOINTS.client.ticketDetail(reference));
  },

  markNotificationRead(id) {
    return apiResource.patch(API_ENDPOINTS.client.notificationRead(id), {});
  },

  updateNotificationStatus(id, isRead) {
    return apiResource.patch(API_ENDPOINTS.client.notificationDetail(id), { isRead });
  },

  markAllNotificationsRead() {
    return apiResource.patch(API_ENDPOINTS.client.notificationsReadAll, {});
  },

  createTicket(body) {
    return apiResource.post(API_ENDPOINTS.client.tickets, body, { requestSchema: ticketRequestSchema });
  },

  uploadTicketAttachments(ticketId, files = []) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });
    return apiResource.upload(API_ENDPOINTS.client.ticketAttachments(ticketId), formData);
  },

  listAfterSalesCases(params = {}) {
    return apiResource.get(API_ENDPOINTS.afterSales.myCases, { query: params });
  },

  listWarrantyItems() {
    return apiResource.get(API_ENDPOINTS.afterSales.myWarrantyItems);
  },

  createAfterSalesCase(body) {
    return apiResource.post(API_ENDPOINTS.afterSales.myCases, body);
  },

  addAfterSalesEvidence(id, body) {
    return apiResource.post(API_ENDPOINTS.afterSales.myEvidence(id), body);
  },

  confirmWarrantySupplierReturn(id, approved) {
    return apiResource.post(API_ENDPOINTS.afterSales.warrantySupplierConsent(id), { approved });
  },

  confirmWarrantyHandover(id) {
    return apiResource.post(API_ENDPOINTS.afterSales.warrantyConfirmHandover(id), {});
  },

  createChatSession(body = {}) {
    return apiResource.post(API_ENDPOINTS.chat.sessions, body);
  },

  sendChatMessage(body = {}) {
    return apiResource.post(API_ENDPOINTS.chat.messages, body);
  },

  getChatSessionMessages(sessionId, sessionAccessToken) {
    return apiResource.get(API_ENDPOINTS.chat.sessionMessages(sessionId), {
      query: sessionAccessToken ? { sessionAccessToken } : {},
    });
  },
};
