import { apiResource } from "@/shared/api/resource";
import { API_ENDPOINTS } from "@/shared/api/endpoints";

export const permissionsApi = {
  listRoles() {
    return apiResource.get(API_ENDPOINTS.accessManagement.roles);
  },

  getRole(id) {
    return apiResource.get(API_ENDPOINTS.accessManagement.roleDetail(id));
  },

  createRole(body) {
    return apiResource.post(API_ENDPOINTS.accessManagement.roles, body);
  },

  updateRole(id, body) {
    return apiResource.patch(API_ENDPOINTS.accessManagement.roleDetail(id), body);
  },

  listPermissions() {
    return apiResource.get(API_ENDPOINTS.accessManagement.permissions);
  },

  replaceRolePermissions(roleId, permissions) {
    return apiResource.put(API_ENDPOINTS.accessManagement.rolePermissions(roleId), { permissions });
  },

  listUsers() {
    return apiResource.get(API_ENDPOINTS.accessManagement.users);
  },

  updateUserRole(userId, roleId) {
    return apiResource.patch(API_ENDPOINTS.accessManagement.userRole(userId), { roleId });
  },
};
