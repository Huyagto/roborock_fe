"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/login/AuthContext";
import { permissionsApi } from "../../api";
import { usePermissions } from "../../hooks/usePermissions";
import styles from "./AccessManagementPage.module.css";

export default function AccessManagementPage() {
  const { user } = useAuth();
  const { can, canAny } = usePermissions();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUserRoleId, setSelectedUserRoleId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedRole = useMemo(
    () => roles.find((role) => String(role.id) === String(selectedRoleId)),
    [roles, selectedRoleId],
  );

  const permissionModules = useMemo(() => {
    const groups = new Map();

    permissions.forEach((permission) => {
      const moduleKey = permission.moduleKey || permission.resource || "general";
      const moduleName = permission.moduleName || moduleKey;
      if (!groups.has(moduleKey)) {
        groups.set(moduleKey, {
          key: moduleKey,
          name: moduleName,
          permissions: [],
        });
      }
      groups.get(moduleKey).permissions.push(permission);
    });

    return [...groups.values()];
  }, [permissions]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!canAny(["role.read", "permission.assign", "user.read"])) return;
      setLoading(true);
      setError("");
      try {
        const [roleItems, permissionItems, userItems] = await Promise.all([
          can("role.read") ? permissionsApi.listRoles() : [],
          can("role.read") ? permissionsApi.listPermissions() : [],
          can("user.read") ? permissionsApi.listUsers() : [],
        ]);

        if (!mounted) return;
        const firstRole = roleItems?.[0];
        setRoles(roleItems || []);
        setPermissions(permissionItems || []);
        setUsers(userItems || []);
        setSelectedRoleId(firstRole?.id || "");
        setSelectedPermissions(firstRole?.permissions?.map((permission) => permission.key || permission.code) || []);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [can, canAny]);

  const togglePermission = (permissionKey) => {
    setSelectedPermissions((current) =>
      current.includes(permissionKey)
        ? current.filter((item) => item !== permissionKey)
        : [...current, permissionKey],
    );
  };

  const selectRole = (role) => {
    setSelectedRoleId(role.id);
    setSelectedPermissions(role.permissions?.map((permission) => permission.key || permission.code) || []);
  };

  const selectUser = (userId) => {
    const nextUser = users.find((item) => String(item.id) === String(userId));
    setSelectedUserId(userId);
    setSelectedUserRoleId(nextUser?.role?.id || "");
  };

  const savePermissions = async () => {
    if (!selectedRoleId || !can("permission.assign")) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const role = await permissionsApi.replaceRolePermissions(selectedRoleId, selectedPermissions);
      setRoles((current) => current.map((item) => (item.id === role.id ? role : item)));
      setMessage("Da cap nhat quyen cho role.");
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
      setMessage("Da cap nhat role cho user.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (!canAny(["role.read", "permission.assign", "user.read"])) {
    return (
      <main className={styles.page}>
        <section className={styles.emptyState}>
          <span>Access denied</span>
          <h1>Khong co quyen quan tri phan quyen</h1>
          <p>Tai khoan hien tai chua co permission phu hop de xem module nay.</p>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span>System Admin</span>
        <h1>Role & Permission</h1>
        <p>Quan ly role, permission catalog va gan quyen. Khong xu ly nghiep vu kinh doanh tai day.</p>
      </header>

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}

      <section className={styles.grid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2>Roles</h2>
            <span>{roles.length}</span>
          </div>
          <div className={styles.list}>
            {roles.map((role) => (
              <button
                key={role.id}
                type="button"
                className={`${styles.listItem} ${String(role.id) === String(selectedRoleId) ? styles.listItemActive : ""}`}
                onClick={() => selectRole(role)}
              >
                <strong>{role.name}</strong>
                <small>{role.permissions?.length || 0} permissions</small>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2>Permission catalog</h2>
            <button type="button" onClick={savePermissions} disabled={loading || !can("permission.assign")}>
              Save role permissions
            </button>
          </div>
          <div className={styles.permissionModules}>
            {permissionModules.map((module) => (
              <section key={module.key} className={styles.permissionModule}>
                <div className={styles.moduleHeader}>
                  <strong>{module.name}</strong>
                  <small>{module.permissions.length} chức năng</small>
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
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2>User role assignment</h2>
            <button type="button" onClick={saveUserRole} disabled={loading || !can("user.update")}>
              Save user role
            </button>
          </div>
          <div className={styles.formRow}>
            <label>
              User
              <select value={selectedUserId} onChange={(event) => selectUser(event.target.value)}>
                <option value="">Chon user</option>
                {users.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.fullName} - {item.email}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Role
              <select value={selectedUserRoleId} onChange={(event) => setSelectedUserRoleId(event.target.value)}>
                <option value="">Chon role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>
    </main>
  );
}
