import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/features/auth/components/AuthContext";
import { permissionsApi } from "../../api/permissionsApi";
import { usePermissions } from "../../hooks/usePermissions";
import { AUDIT_PAGE_SIZE } from "./accessManagementModel";
import useAccessManagementSelection from "./useAccessManagementSelection";

export default function useAccessManagementController({ initialView, userGroup, showAuditView, accessMode }) {
  const { user, logout } = useAuth();
  const { can, canAny, refreshPermissions } = usePermissions();
  const [activeView, setActiveView] = useState(initialView);
  const [roles, setRoles] = useState([]);
  const [permissionTree, setPermissionTree] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditPagination, setAuditPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: AUDIT_PAGE_SIZE });
  const [auditQuery, setAuditQuery] = useState({ search: "", module: "", action: "", page: 1 });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadedAccessMode, setLoadedAccessMode] = useState("");
  const canManageRoles = canAny(["role.read", "user.read", "user.update"]);
  const canManagePermissions = canAny(["role.read", "permission.assign"]);
  const canManageAccess = accessMode === "roles" ? canManageRoles : canManagePermissions;
  const canReadRoles = can("role.read");
  const canViewAudit = showAuditView && can("audit_log.read");
  const selection = useAccessManagementSelection({ roles, permissionTree, users, userGroup });
  const { selectedRole, setSelectedPermissions, setSelectedRoleId } = selection;
  const auditModules = useMemo(() => [...new Set(auditLogs.map((log) => log.module).filter(Boolean))], [auditLogs]);

  useEffect(() => {
    const timer = window.setTimeout(() => setActiveView(initialView), 0);
    return () => window.clearTimeout(timer);
  }, [initialView]);

  useEffect(() => {
    let mounted = true;
    async function loadAccessData() {
      if (!canManageAccess) return;
      setLoading(true);
      setError("");
      try {
        const [roleItems, permissionModules, userItems] = await Promise.all([
          canReadRoles ? permissionsApi.listRoles() : [],
          accessMode === "permissions" && canReadRoles ? permissionsApi.listPermissionTree() : [],
          accessMode === "roles" && can("user.read") ? permissionsApi.listUsers({ scope: "backoffice" }) : [],
        ]);
        if (!mounted) return;
        const safeRoles = roleItems || [];
        setRoles(safeRoles);
        setPermissionTree(permissionModules || []);
        setUsers(userItems || []);
        setSelectedRoleId((current) => safeRoles.some((role) => String(role.id) === String(current)) ? current : safeRoles[0]?.id || "");
      } catch (cause) {
        if (mounted) setError(cause.message);
      } finally {
        if (mounted) { setLoadedAccessMode(accessMode); setLoading(false); }
      }
    }
    void loadAccessData();
    return () => { mounted = false; };
  }, [accessMode, can, canManageAccess, canReadRoles, setSelectedRoleId]);

  useEffect(() => {
    if (!selectedRole) return;
    const timer = window.setTimeout(() => setSelectedPermissions(
      selectedRole.permissions?.map((permission) => permission.key || permission.code) || [],
    ), 0);
    return () => window.clearTimeout(timer);
  }, [selectedRole, setSelectedPermissions]);

  useEffect(() => {
    let mounted = true;
    async function loadAuditLogs() {
      if (!canViewAudit) return;
      setLoading(true);
      setError("");
      try {
        const data = await permissionsApi.listAuditLogs({ ...auditQuery, limit: AUDIT_PAGE_SIZE });
        if (!mounted) return;
        setAuditLogs(data.items || []);
        setAuditPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: AUDIT_PAGE_SIZE });
      } catch (cause) {
        if (mounted) setError(cause.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void loadAuditLogs();
    return () => { mounted = false; };
  }, [auditQuery, canViewAudit]);

  useEffect(() => {
    function handleRealtime(event) {
      const type = event?.detail?.type || "";
      if (!["permission.changed", "role.changed"].includes(type) && !type.startsWith("content.")) return;
      if (canManageAccess) {
        void permissionsApi.listRoles().then((items) => setRoles(items || [])).catch(() => {});
        if (accessMode === "permissions") void permissionsApi.listPermissionTree().then((items) => setPermissionTree(items || [])).catch(() => {});
        if (accessMode === "roles" && can("user.read")) void permissionsApi.listUsers({ scope: "backoffice" }).then((items) => setUsers(items || [])).catch(() => {});
      }
      if (canViewAudit) setAuditQuery((current) => ({ ...current }));
    }
    window.addEventListener("robo:realtime", handleRealtime);
    return () => window.removeEventListener("robo:realtime", handleRealtime);
  }, [accessMode, can, canManageAccess, canViewAudit]);

  async function savePermissions() {
    if (!selection.selectedRoleId || !can("permission.assign") || selection.protectedRole) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const role = await permissionsApi.replaceRolePermissions(selection.selectedRoleId, selection.selectedPermissions);
      setRoles((current) => current.map((item) => item.id === role.id ? role : item));
      selection.setSelectedPermissions(role.permissions?.map((permission) => permission.key || permission.code) || []);
      if (String(user?.role || "") === String(role?.name || "")) await refreshPermissions();
      setMessage("Đã cập nhật quyền cho vai trò.");
    } catch (cause) { setError(cause.message); } finally { setLoading(false); }
  }

  async function saveUserRole() {
    if (!selection.selectedUserId || !selection.selectedUserRoleId || !can("user.update")) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const updatedUser = await permissionsApi.updateUserRole(selection.selectedUserId, Number(selection.selectedUserRoleId));
      setUsers((current) => current.map((item) => item.id === updatedUser.id ? updatedUser : item));
      if (Number(updatedUser?.id) === Number(user?.id)) await refreshPermissions();
      setMessage("Đã cập nhật vai trò cho người dùng.");
    } catch (cause) { setError(cause.message); } finally { setLoading(false); }
  }

  return {
    user, logout, can, activeView, setActiveView, canManageAccess, canViewAudit,
    message, error, loading, accessLoading: loading || loadedAccessMode !== accessMode,
    modeReady: loadedAccessMode === accessMode,
    roleAssignments: {
      access: { can, loading: loading || loadedAccessMode !== accessMode, protectedRole: selection.protectedRole },
      actions: { saveUserRole, selectUser: selection.selectUser },
      roleState: { filteredRoles: selection.filteredRoles, roleSearch: selection.roleSearch, roles, selectedRoleId: selection.selectedRoleId, setRoleSearch: selection.setRoleSearch },
      userState: { assignableRoles: selection.assignableRoles, filteredUsers: selection.filteredUsers, selectedUserId: selection.selectedUserId, selectedUserRoleId: selection.selectedUserRoleId, setSelectedUserRoleId: selection.setSelectedUserRoleId, setUserRoleFilter: selection.setUserRoleFilter, setUserSearch: selection.setUserSearch, userRoleFilter: selection.userRoleFilter, userSearch: selection.userSearch },
    },
    rolePermissions: {
      access: { can, loading: loading || loadedAccessMode !== accessMode, protectedRole: selection.protectedRole },
      actions: { savePermissions, selectRole: selection.selectRole, toggleModulePermissions: selection.toggleModulePermissions, togglePermission: selection.togglePermission },
      permissionState: { filteredPermissionModules: selection.filteredPermissionModules, permissionSearch: selection.permissionSearch, selectedPermissions: selection.selectedPermissions, selectedRole: selection.selectedRole, setPermissionSearch: selection.setPermissionSearch },
      roleState: { filteredRoles: selection.filteredRoles, roleSearch: selection.roleSearch, roles, selectedRoleId: selection.selectedRoleId, setRoleSearch: selection.setRoleSearch },
    },
    audit: { auditLogs, auditModules, auditPagination, auditQuery, loading, setAuditQuery },
  };
}
