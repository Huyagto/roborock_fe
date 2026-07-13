"use client";

import { LogOut } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/components/AuthContext";
import { permissionsApi } from "../../api/permissionsApi";
import { usePermissions } from "../../hooks/usePermissions";
import {
  AUDIT_PAGE_SIZE,
  filterPermissionModules,
  filterRoles,
  filterUsers,
} from "./accessManagementModel";
import AccessAuditView from "./AccessAuditView";
import AccessRolesView from "./AccessRolesView";
import styles from "./AccessManagementPage.module.css";

export default function AccessManagementPage({
  initialView = "roles",
  userGroup = "all",
  hideLogout = false,
  embedded = false,
  showAuditView = true,
}) {
  const { user, logout } = useAuth();
  const { can, canAny, refreshPermissions } = usePermissions();
  const [activeView, setActiveView] = useState(initialView);
  const [roles, setRoles] = useState([]);
  const [permissionTree, setPermissionTree] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditPagination, setAuditPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: AUDIT_PAGE_SIZE });
  const [auditQuery, setAuditQuery] = useState({ search: "", module: "", action: "", page: 1 });
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUserRoleId, setSelectedUserRoleId] = useState("");
  const [roleSearch, setRoleSearch] = useState("");
  const [permissionSearch, setPermissionSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canManageAccess = canAny(["role.read", "permission.assign", "user.read"]);
  const canViewAudit = showAuditView && can("audit_log.read");

  const selectedRole = useMemo(
    () => roles.find((role) => String(role.id) === String(selectedRoleId)) || null,
    [roles, selectedRoleId],
  );

  const filteredRoles = useMemo(() => filterRoles(roles, roleSearch), [roleSearch, roles]);

  const filteredPermissionModules = useMemo(
    () => filterPermissionModules(permissionTree, permissionSearch),
    [permissionSearch, permissionTree],
  );
  const protectedRole = selectedRole?.name === "SYSTEM_ADMIN";

  const filteredUsers = useMemo(
    () => filterUsers(users, { search: userSearch, roleName: userRoleFilter, userGroup })
      .filter((item) => item.role?.name !== "SYSTEM_ADMIN"),
    [userGroup, userRoleFilter, userSearch, users],
  );

  const auditModules = useMemo(() => [...new Set(auditLogs.map((log) => log.module).filter(Boolean))], [auditLogs]);
  const assignableRoles = useMemo(
    () => roles.filter((role) => role.name !== "SYSTEM_ADMIN"),
    [roles],
  );

  useEffect(() => {
    window.setTimeout(() => setActiveView(initialView), 0);
  }, [initialView]);

  useEffect(() => {
    let mounted = true;

    async function loadAccessData() {
      if (!canManageAccess) return;

      setLoading(true);
      setError("");

      try {
        const [roleItems, permissionModules, userItems] = await Promise.all([
          can("role.read") ? permissionsApi.listRoles() : [],
          can("role.read") ? permissionsApi.listPermissionTree() : [],
          can("user.read") ? permissionsApi.listUsers({ scope: "backoffice" }) : [],
        ]);

        if (!mounted) return;

        const safeRoles = roleItems || [];
        const safePermissionTree = permissionModules || [];
        const safeUsers = userItems || [];
        const firstRole = safeRoles[0] || null;
        const nextSelectedRoleId = safeRoles.some((role) => String(role.id) === String(selectedRoleId))
          ? selectedRoleId
          : firstRole?.id || "";

        setRoles(safeRoles);
        setPermissionTree(safePermissionTree);
        setUsers(safeUsers);
        setSelectedRoleId(nextSelectedRoleId);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadAccessData();

    return () => {
      mounted = false;
    };
  }, [can, canManageAccess, selectedRoleId]);

  useEffect(() => {
    if (!selectedRole) return;
    window.setTimeout(() => {
      setSelectedPermissions(selectedRole.permissions?.map((permission) => permission.key || permission.code) || []);
    }, 0);
  }, [selectedRole]);

  useEffect(() => {
    let mounted = true;

    async function loadAuditLogs() {
      if (!canViewAudit) return;

      setLoading(true);
      setError("");

      try {
        const data = await permissionsApi.listAuditLogs({
          ...auditQuery,
          limit: AUDIT_PAGE_SIZE,
        });

        if (!mounted) return;
        setAuditLogs(data.items || []);
        setAuditPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: AUDIT_PAGE_SIZE });
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadAuditLogs();

    return () => {
      mounted = false;
    };
  }, [auditQuery, canViewAudit]);

  useEffect(() => {
    function handleRealtime(event) {
      const type = event?.detail?.type || "";

      if (type === "permission.changed" || type === "role.changed" || type.startsWith("content.")) {
        if (canManageAccess) {
          void permissionsApi.listRoles().then((items) => setRoles(items || [])).catch(() => {});
          void permissionsApi.listPermissionTree().then((items) => setPermissionTree(items || [])).catch(() => {});
          if (can("user.read")) {
            void permissionsApi.listUsers({ scope: "backoffice" }).then((items) => setUsers(items || [])).catch(() => {});
          }
        }

        if (canViewAudit) {
          setAuditQuery((current) => ({ ...current }));
        }
      }
    }

    window.addEventListener("robo:realtime", handleRealtime);
    return () => window.removeEventListener("robo:realtime", handleRealtime);
  }, [can, canManageAccess, canViewAudit]);

  const selectRole = (role) => {
    setSelectedRoleId(role.id);
    setSelectedPermissions(role.permissions?.map((permission) => permission.key || permission.code) || []);
  };

  const selectUser = (userId) => {
    const nextUser = users.find((item) => String(item.id) === String(userId));
    setSelectedUserId(userId);
    setSelectedUserRoleId(nextUser?.role?.id || "");
  };

  const togglePermission = (permissionKey) => {
    if (protectedRole) return;
    setSelectedPermissions((current) =>
      current.includes(permissionKey)
        ? current.filter((item) => item !== permissionKey)
        : [...current, permissionKey],
    );
  };

  const toggleModulePermissions = (module) => {
    if (protectedRole) return;
    const moduleKeys = module.permissions.map((permission) => permission.key || permission.code);
    const allSelected = moduleKeys.every((key) => selectedPermissions.includes(key));

    setSelectedPermissions((current) => {
      if (allSelected) {
        return current.filter((key) => !moduleKeys.includes(key));
      }

      return [...new Set([...current, ...moduleKeys])];
    });
  };

  const savePermissions = async () => {
    if (!selectedRoleId || !can("permission.assign") || protectedRole) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const role = await permissionsApi.replaceRolePermissions(selectedRoleId, selectedPermissions);
      setRoles((current) => current.map((item) => (item.id === role.id ? role : item)));
      setSelectedPermissions(role.permissions?.map((permission) => permission.key || permission.code) || []);
      if (String(user?.role || "") === String(role?.name || "")) {
        await refreshPermissions();
      }
      setMessage("Đã cập nhật quyền cho vai trò.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveUserRole = async () => {
    if (!selectedUserId || !selectedUserRoleId || !can("user.update")) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updatedUser = await permissionsApi.updateUserRole(selectedUserId, Number(selectedUserRoleId));
      setUsers((current) => current.map((item) => (item.id === updatedUser.id ? updatedUser : item)));
      if (Number(updatedUser?.id) === Number(user?.id)) {
        await refreshPermissions();
      }
      setMessage("Đã cập nhật vai trò cho người dùng.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (!canManageAccess && !canViewAudit) {
    return (
      <main className={styles.page}>
        <section className={styles.emptyState}>
          <span>Không được phép truy cập</span>
          <h1>Không có quyền xem trang này</h1>
          <p>Tài khoản hiện tại chưa có quyền phù hợp để vào khu vực quản trị hệ thống.</p>
        </section>
      </main>
    );
  }

  const PageElement = embedded ? "section" : "main";

  return (
    <PageElement className={`${styles.page} ${embedded ? styles.embeddedPage : ""}`}>
      {!embedded ? <header className={styles.header}>
        <div>
          <span>Quản trị hệ thống</span>
          <h1>Phân quyền và nhật ký</h1>
          <p>Quản lý vai trò, quyền truy cập, phân vai trò cho người dùng và theo dõi nhật ký hệ thống.</p>
        </div>
        {!hideLogout ? (
          <button type="button" className={styles.logoutButton} onClick={logout}>
            <LogOut size={16} strokeWidth={1.9} />
            Đăng xuất
          </button>
        ) : null}
      </header> : null}

      {showAuditView ? <div className={styles.viewTabs}>
        {canManageAccess && (
          <button
            type="button"
            className={activeView === "roles" ? styles.viewTabActive : styles.viewTab}
            onClick={() => setActiveView("roles")}
          >
            Phân quyền
          </button>
        )}
        {canViewAudit && (
          <button
            type="button"
            className={activeView === "audit" ? styles.viewTabActive : styles.viewTab}
            onClick={() => setActiveView("audit")}
          >
            Nhật ký hệ thống
          </button>
        )}
      </div> : null}

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}

      {activeView === "roles" && canManageAccess && (
        <AccessRolesView
          access={{ can, loading, protectedRole }}
          actions={{ savePermissions, saveUserRole, selectRole, selectUser, toggleModulePermissions, togglePermission }}
          permissionState={{ filteredPermissionModules, permissionSearch, selectedPermissions, selectedRole, setPermissionSearch }}
          roleState={{ filteredRoles, roleSearch, roles, selectedRoleId, setRoleSearch }}
          userState={{ assignableRoles, filteredUsers, selectedUserId, selectedUserRoleId, setSelectedUserRoleId, setUserRoleFilter, setUserSearch, userRoleFilter, userSearch }}
        />
      )}
      {activeView === "audit" && canViewAudit && (
        <AccessAuditView
          auditLogs={auditLogs}
          auditModules={auditModules}
          auditPagination={auditPagination}
          auditQuery={auditQuery}
          loading={loading}
          setAuditQuery={setAuditQuery}
        />
      )}
    </PageElement>
  );
}
