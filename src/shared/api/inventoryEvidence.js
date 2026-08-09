import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";

export function uploadInventoryEvidenceImage(file) {
  const body = new FormData();
  body.append("image", file);
  return apiResource.upload(API_ENDPOINTS.inventoryEvidence.image, body);
}
