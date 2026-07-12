import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { apiResource } from "@/shared/api/resource";
import { profileInputSchema } from "./profileSchemas";

export function getProfiles() {
  return apiResource.get(API_ENDPOINTS.profiles.list);
}

export function getProfileById(id) {
  return apiResource.get(API_ENDPOINTS.profiles.detail(id));
}

export function createProfile(data) {
  return apiResource.post(API_ENDPOINTS.profiles.list, data, { requestSchema: profileInputSchema });
}

export function updateProfile(id, data) {
  return apiResource.put(API_ENDPOINTS.profiles.detail(id), data, { requestSchema: profileInputSchema });
}

export function deleteProfile(id) {
  return apiResource.delete(API_ENDPOINTS.profiles.detail(id));
}

export function setDefaultProfile(id) {
  return apiResource.patch(API_ENDPOINTS.profiles.setDefault(id));
}
