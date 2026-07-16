import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export function listAfterSalesCases(params = {}) {
  return apiResource.get(API_ENDPOINTS.afterSales.myCases, { query: params });
}

export function listWarrantyItems() {
  return apiResource.get(API_ENDPOINTS.afterSales.myWarrantyItems);
}

export function createAfterSalesCase(body) {
  return apiResource.post(API_ENDPOINTS.afterSales.myCases, body);
}

export function addAfterSalesEvidence(id, body) {
  return apiResource.post(API_ENDPOINTS.afterSales.myEvidence(id), body);
}

export function confirmWarrantySupplierReturn(id, approved) {
  return apiResource.post(API_ENDPOINTS.afterSales.warrantySupplierConsent(id), { approved });
}

export function confirmWarrantyHandover(id) {
  return apiResource.post(API_ENDPOINTS.afterSales.warrantyConfirmHandover(id), {});
}
