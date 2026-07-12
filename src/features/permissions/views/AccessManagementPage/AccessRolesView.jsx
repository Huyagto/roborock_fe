import { formatModuleLabel, formatRoleLabel } from "./accessManagementModel";
import styles from "./AccessManagementPage.module.css";

export default function AccessRolesView({ access, actions, permissionState, roleState, userState }) {
  const { can, loading } = access;
  const { savePermissions, saveUserRole, selectRole, selectUser, toggleModulePermissions, togglePermission } = actions;
  const { filteredPermissionModules, permissionSearch, selectedPermissions, selectedRole, setPermissionSearch } = permissionState;
  const { filteredRoles, roleSearch, roles, selectedRoleId, setRoleSearch } = roleState;
  const { assignableRoles, filteredUsers, selectedUserId, selectedUserRoleId, setSelectedUserRoleId, setUserRoleFilter, setUserSearch, userRoleFilter, userSearch } = userState;

  return (<section className={styles.grid}>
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
        </section>  );
}