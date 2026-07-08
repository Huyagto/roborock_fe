"use client";

import { LogOut } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/login/AuthContext";
import { permissionsApi } from "../../api";
import { usePermissions } from "../../hooks/usePermissions";
import styles from "./AccessManagementPage.module.css";

const AUDIT_PAGE_SIZE = 12;
const STAFF_ROLE_NAMES = new Set(["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF"]);

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatRoleLabel(roleName = "") {
  return roleName
    .split("_")
    .map((chunk) => chunk.charAt(0) + chunk.slice(1).toLowerCase())
    .join(" ");
}

function formatModuleLabel(moduleName = "") {
  if (!moduleName) return "General";
  return moduleName;
}

export default function AccessManagementPage({ initialView = "roles", userGroup = "all", hideLogout = false }) {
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
  const canViewAudit = can("audit_log.read");

  const selectedRole = useMemo(
    () => roles.find((role) => String(role.id) === String(selectedRoleId)) || null,
    [roles, selectedRoleId],
  );

  const filteredRoles = useMemo(() => {
    const keyword = roleSearch.trim().toLowerCase();
    if (!keyword) return roles;
    return roles.filter((role) => {
      const haystack = [role.name, formatRoleLabel(role.name), role.roleGroupLabel, role.category]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(keyword);
    });
  }, [roleSearch, roles]);

  const filteredPermissionModules = useMemo(() => {
    const keyword = permissionSearch.trim().toLowerCase();
    if (!keyword) return permissionTree;

    return permissionTree
      .map((module) => ({
        ...module,
        permissions: module.permissions.filter((permission) => {
          const haystack = [
            permission.key,
            permission.name,
            permission.description,
            permission.actionKey,
            permission.moduleName,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(keyword);
        }),
      }))
      .filter((module) => module.permissions.length);
  }, [permissionSearch, permissionTree]);

  const filteredUsers = useMemo(() => {
    const keyword = userSearch.trim().toLowerCase();

    return users.filter((item) => {
      const isStaffRole = STAFF_ROLE_NAMES.has(item.role?.name);
      const matchesGroup = userGroup === "all" || (userGroup === "staff" ? isStaffRole : !isStaffRole);
      const matchesKeyword = !keyword
        || [item.fullName, item.email, item.role?.name].filter(Boolean).join(" ").toLowerCase().includes(keyword);
      const matchesRole = !userRoleFilter || item.role?.name === userRoleFilter;
      return matchesGroup && matchesKeyword && matchesRole;
    });
  }, [userGroup, userRoleFilter, userSearch, users]);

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
  }, [can, canManageAccess]);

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
    setSelectedPermissions((current) =>
      current.includes(permissionKey)
        ? current.filter((item) => item !== permissionKey)
        : [...current, permissionKey],
    );
  };

  const toggleModulePermissions = (module) => {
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
    if (!selectedRoleId || !can("permission.assign")) return;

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
      setMessage("Đã cập nhật permission cho role.");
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
      setMessage("Đã cập nhật role cho user.");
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
          <span>Access denied</span>
          <h1>Không có quyền xem trang này</h1>
          <p>Tài khoản hiện tại chưa có permission phù hợp để vào khu vực System Admin.</p>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span>System Admin</span>
          <h1>Access và audit</h1>
          <p>Quản lý role catalog chuẩn, permission tree, gán role cho user và theo dõi audit log.</p>
        </div>
        {!hideLogout ? (
          <button type="button" className={styles.logoutButton} onClick={logout}>
            <LogOut size={16} strokeWidth={1.9} />
            Đăng xuất
          </button>
        ) : null}
      </header>

      <div className={styles.viewTabs}>
        {canManageAccess && (
          <button
            type="button"
            className={activeView === "roles" ? styles.viewTabActive : styles.viewTab}
            onClick={() => setActiveView("roles")}
          >
            Access control
          </button>
        )}
        {canViewAudit && (
          <button
            type="button"
            className={activeView === "audit" ? styles.viewTabActive : styles.viewTab}
            onClick={() => setActiveView("audit")}
          >
            Audit log
          </button>
        )}
      </div>

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}

      {activeView === "roles" && canManageAccess && (
        <section className={styles.grid}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Role catalog</h2>
                <p className={styles.panelSubtext}>Chỉ hiển thị role chuẩn theo nghiệp vụ mới.</p>
              </div>
              <span>{roles.length}</span>
            </div>
            <div className={styles.panelBody}>
              <input
                className={styles.toolbarInput}
                value={roleSearch}
                onChange={(event) => setRoleSearch(event.target.value)}
                placeholder="Tìm role..."
              />
            </div>
            <div className={styles.list}>
              {filteredRoles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  className={`${styles.listItem} ${String(role.id) === String(selectedRoleId) ? styles.listItemActive : ""}`}
                  onClick={() => selectRole(role)}
                >
                  <div className={styles.roleTopRow}>
                    <strong>{formatRoleLabel(role.name)}</strong>
                    <span className={styles.roleBadge}>{role.roleGroupLabel || role.category}</span>
                  </div>
                  <small>{role.permissions?.length || 0} permissions</small>
                </button>
              ))}

              {!filteredRoles.length && <div className={styles.emptyRow}>Không tìm thấy role phù hợp.</div>}
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permission tree</h2>
                <p className={styles.panelSubtext}>
                  {selectedRole ? `Đang chỉnh role ${formatRoleLabel(selectedRole.name)}` : "Chọn role để gán permission."}
                </p>
              </div>
              <button type="button" onClick={savePermissions} disabled={loading || !can("permission.assign")}>
                Save role permissions
              </button>
            </div>
            <div className={styles.panelBody}>
              <input
                className={styles.toolbarInput}
                value={permissionSearch}
                onChange={(event) => setPermissionSearch(event.target.value)}
                placeholder="Tìm permission, module, action..."
              />
              <div className={styles.permissionSummary}>
                <span>{selectedPermissions.length} permission đang chọn</span>
                <span>{filteredPermissionModules.length} module</span>
              </div>
            </div>
            <div className={styles.permissionModules}>
              {filteredPermissionModules.map((module) => {
                const moduleKeys = module.permissions.map((permission) => permission.key || permission.code);
                const selectedCount = moduleKeys.filter((key) => selectedPermissions.includes(key)).length;
                const allSelected = moduleKeys.length > 0 && selectedCount === moduleKeys.length;

                return (
                  <section key={module.key} className={styles.permissionModule}>
                    <div className={styles.moduleHeader}>
                      <div>
                        <strong>{formatModuleLabel(module.name)}</strong>
                        <small>
                          {selectedCount}/{module.permissions.length} permission
                        </small>
                      </div>
                      <button
                        type="button"
                        className={styles.inlineAction}
                        disabled={!can("permission.assign") || !module.permissions.length}
                        onClick={() => toggleModulePermissions(module)}
                      >
                        {allSelected ? "Bỏ chọn module" : "Chọn cả module"}
                      </button>
                    </div>
                    <div className={styles.permissionGrid}>
                      {module.permissions.map((permission) => {
                        const key = permission.key || permission.code;
                        return (
                          <label key={key} className={styles.permissionItem}>
                            <input
                              type="checkbox"
                              checked={selectedPermissions.includes(key)}
                              disabled={!can("permission.assign")}
                              onChange={() => togglePermission(key)}
                            />
                            <span>
                              <strong>{permission.actionKey || key}</strong>
                              <small>{permission.name || permission.description || key}</small>
                              <code className={styles.permissionCode}>{key}</code>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              {!filteredPermissionModules.length && (
                <div className={styles.emptyRow}>{loading ? "Đang tải permission tree..." : "Không có permission phù hợp."}</div>
              )}
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>User role assignment</h2>
                <p className={styles.panelSubtext}>Gán user vào role chuẩn của hệ thống, không sinh thêm role mới.</p>
              </div>
              <button type="button" onClick={saveUserRole} disabled={loading || !can("user.update")}>
                Save user role
              </button>
            </div>
            <div className={styles.formStack}>
              <div className={styles.formRow}>
                <label>
                  Tìm user
                  <input
                    value={userSearch}
                    onChange={(event) => setUserSearch(event.target.value)}
                    placeholder="Tìm theo tên, email..."
                  />
                </label>
                <label>
                  Lọc role
                  <select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)}>
                    <option value="">Tất cả role</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.name}>
                        {formatRoleLabel(role.name)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className={styles.formRow}>
                <label>
                  User
                  <select value={selectedUserId} onChange={(event) => selectUser(event.target.value)}>
                    <option value="">Chọn user</option>
                    {filteredUsers.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.fullName} - {item.email}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Role
                  <select value={selectedUserRoleId} onChange={(event) => setSelectedUserRoleId(event.target.value)}>
                    <option value="">Chọn role</option>
                    {assignableRoles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {formatRoleLabel(role.name)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className={styles.userList}>
                {filteredUsers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.userCard} ${String(item.id) === String(selectedUserId) ? styles.userCardActive : ""}`}
                    onClick={() => selectUser(String(item.id))}
                  >
                    <strong>{item.fullName}</strong>
                    <small>{item.email}</small>
                    <span>
                      {formatRoleLabel(item.role?.name || "")}
                      {item.status ? ` · ${item.status}` : ""}
                    </span>
                  </button>
                ))}
                {!filteredUsers.length && <div className={styles.emptyRow}>Không tìm thấy user phù hợp.</div>}
              </div>
            </div>
          </div>
        </section>
      )}

      {activeView === "audit" && canViewAudit && (
        <section className={styles.auditLayout}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Audit filters</h2>
                <p className={styles.panelSubtext}>Lọc theo module, action hoặc nội dung mô tả.</p>
              </div>
            </div>
            <div className={styles.auditFilters}>
              <label>
                Search
                <input
                  value={auditQuery.search}
                  onChange={(event) => setAuditQuery((current) => ({ ...current, page: 1, search: event.target.value }))}
                  placeholder="Tìm mô tả, module, action, email..."
                />
              </label>
              <label>
                Module
                <select
                  value={auditQuery.module}
                  onChange={(event) => setAuditQuery((current) => ({ ...current, page: 1, module: event.target.value }))}
                >
                  <option value="">Tất cả module</option>
                  {auditModules.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Action
                <input
                  value={auditQuery.action}
                  onChange={(event) => setAuditQuery((current) => ({ ...current, page: 1, action: event.target.value }))}
                  placeholder="Ví dụ: product.update"
                />
              </label>
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Audit log</h2>
                <p className={styles.panelSubtext}>{auditPagination.total || 0} bản ghi</p>
              </div>
              <div className={styles.pagination}>
                <button
                  type="button"
                  className={styles.ghostButton}
                  disabled={loading || Number(auditPagination.page || 1) <= 1}
                  onClick={() =>
                    setAuditQuery((current) => ({ ...current, page: Math.max(1, Number(auditPagination.page || 1) - 1) }))
                  }
                >
                  Trước
                </button>
                <span>
                  Trang {auditPagination.page || 1}/{auditPagination.totalPages || 1}
                </span>
                <button
                  type="button"
                  className={styles.ghostButton}
                  disabled={loading || Number(auditPagination.page || 1) >= Number(auditPagination.totalPages || 1)}
                  onClick={() =>
                    setAuditQuery((current) => ({
                      ...current,
                      page: Math.min(Number(auditPagination.totalPages || 1), Number(auditPagination.page || 1) + 1),
                    }))
                  }
                >
                  Sau
                </button>
              </div>
            </div>

            <div className={styles.auditList}>
              {auditLogs.map((log) => (
                <article key={log.id} className={styles.auditItem}>
                  <div className={styles.auditTopRow}>
                    <div className={styles.auditBadges}>
                      <span className={styles.auditBadge}>{log.module}</span>
                      <span className={styles.auditBadgeMuted}>{log.action}</span>
                    </div>
                    <time>{formatDateTime(log.createdAt)}</time>
                  </div>
                  <strong className={styles.auditTitle}>{log.description || "Audit event"}</strong>
                  <div className={styles.auditMeta}>
                    <span>{log.user?.fullName || "Unknown user"}</span>
                    <span>{log.user?.email || "-"}</span>
                    <span>{log.ipAddress || "-"}</span>
                  </div>
                  <details className={styles.auditDetails}>
                    <summary>Xem dữ liệu thay đổi</summary>
                    <div className={styles.auditJsonGrid}>
                      <div>
                        <span>Old value</span>
                        <pre>{JSON.stringify(log.oldValue, null, 2) || "null"}</pre>
                      </div>
                      <div>
                        <span>New value</span>
                        <pre>{JSON.stringify(log.newValue, null, 2) || "null"}</pre>
                      </div>
                    </div>
                  </details>
                </article>
              ))}

              {!auditLogs.length && (
                <div className={styles.emptyRow}>{loading ? "Đang tải audit log..." : "Chưa có audit log phù hợp."}</div>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
