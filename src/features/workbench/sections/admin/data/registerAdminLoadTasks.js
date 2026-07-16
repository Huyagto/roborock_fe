import { permissionsApi } from "@/features/permissions/api/permissionsApi";
import { normalizeWorkbenchData } from "@/features/workbench/domain/workbenchPublicApi";

export function registerAdminLoadTasks({ auditLogPage, can, isMounted, queueTask, state }) {
  if (can("user.read")) {
    queueTask("người dùng", () => permissionsApi.listUsers({ scope: "backoffice" }).then((data) => {
      if (isMounted()) state.setUsers(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("role.read") || can("user.update")) {
    queueTask("vai trò", () => permissionsApi.listRoles().then((data) => {
      if (isMounted()) state.setRoles(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("audit_log.read")) {
    queueTask("nhật ký hệ thống", () => permissionsApi.listAuditLogs({ limit: 12, page: auditLogPage }).then((data) => {
      if (!isMounted()) return;
      state.setAuditLogs(data.items || []);
      state.setAuditLogPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
    }));
  }
}
