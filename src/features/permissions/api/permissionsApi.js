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

  listPermissionTree() {
    return apiResource.get(API_ENDPOINTS.accessManagement.permissionTree);
  },

  replaceRolePermissions(roleId, permissions) {
    return apiResource.put(API_ENDPOINTS.accessManagement.rolePermissions(roleId), { permissions });
  },

  listUsers(params = {}) {
    return apiResource.get(API_ENDPOINTS.accessManagement.users, { query: params });
  },

  createUser(body) {
    return apiResource.post(API_ENDPOINTS.accessManagement.users, body);
  },

  updateUser(userId, body) {
    return apiResource.patch(API_ENDPOINTS.accessManagement.userDetail(userId), body);
  },

  updateUserRole(userId, roleId) {
    return apiResource.patch(API_ENDPOINTS.accessManagement.userRole(userId), { roleId });
  },

  replaceUserBranches(userId, branchIds) {
    return apiResource.put(API_ENDPOINTS.accessManagement.userBranches(userId), { branchIds });
  },

  listAuditLogs(params) {
    return apiResource.get(API_ENDPOINTS.accessManagement.auditLogs, { query: params });
  },

  listActivityLogs(params) {
    return apiResource.get(API_ENDPOINTS.accessManagement.activityLogs, { query: params });
  },

  listBranches() {
    return apiResource.get(API_ENDPOINTS.accessManagement.branches);
  },

  createBranch(body) {
    return apiResource.post(API_ENDPOINTS.accessManagement.branches, body);
  },

  updateBranch(branchId, body) {
    return apiResource.patch(API_ENDPOINTS.accessManagement.branchDetail(branchId), body);
  },

  listLoginLogs(params = {}) {
    return apiResource.get(API_ENDPOINTS.accessManagement.loginLogs, { query: params });
  },

  listErrorLogs(params = {}) {
    return apiResource.get(API_ENDPOINTS.accessManagement.errorLogs, { query: params });
  },

  listSystemBackups() {
    return apiResource.get(API_ENDPOINTS.accessManagement.systemBackups);
  },

  createSystemBackup() {
    return apiResource.post(API_ENDPOINTS.accessManagement.systemBackups, {});
  },

  restoreSystemBackup(fileName) {
    return apiResource.post(API_ENDPOINTS.accessManagement.systemBackupRestore, { fileName });
  },
};
