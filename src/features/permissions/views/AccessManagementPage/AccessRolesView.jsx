import { formatModuleLabel, formatRoleLabel, formatUserStatusLabel } from "./accessManagementModel";
import styles from "./AccessManagementPage.module.css";

export default function AccessRolesView({ access, actions, permissionState, roleState, userState }) {
  const { can, loading, protectedRole } = access;
  const { savePermissions, saveUserRole, selectRole, selectUser, toggleModulePermissions, togglePermission } = actions;
  const { filteredPermissionModules, permissionSearch, selectedPermissions, selectedRole, setPermissionSearch } = permissionState;
  const { filteredRoles, roleSearch, roles, selectedRoleId, setRoleSearch } = roleState;
  const { assignableRoles, filteredUsers, selectedUserId, selectedUserRoleId, setSelectedUserRoleId, setUserRoleFilter, setUserSearch, userRoleFilter, userSearch } = userState;

  return (<section className={styles.grid}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Danh sách vai trò</h2>
                <p className={styles.panelSubtext}>Các vai trò chuẩn đang được sử dụng trong hệ thống.</p>
              </div>
              <span>{roles.length}</span>
            </div>
            <div className={styles.panelBody}>
              <input
                className={styles.toolbarInput}
                value={roleSearch}
                onChange={(event) => setRoleSearch(event.target.value)}
                placeholder="Tìm vai trò..."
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
                  <small>{role.permissions?.length || 0} quyền</small>
                </button>
              ))}

              {!filteredRoles.length && <div className={styles.emptyRow}>Không tìm thấy vai trò phù hợp.</div>}
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Danh sách quyền</h2>
                <p className={styles.panelSubtext}>
                  {selectedRole ? `Đang chỉnh vai trò ${formatRoleLabel(selectedRole.name)}` : "Chọn vai trò để gán quyền."}
                </p>
              </div>
              {protectedRole ? (
                <span className={styles.protectedNotice}>Vai trò hệ thống được bảo vệ</span>
              ) : (
                <button type="button" onClick={savePermissions} disabled={loading || !can("permission.assign")}>
                  Lưu quyền cho vai trò
                </button>
              )}
            </div>
            <div className={styles.panelBody}>
              <input
                className={styles.toolbarInput}
                value={permissionSearch}
                onChange={(event) => setPermissionSearch(event.target.value)}
                placeholder="Tìm quyền, nhóm chức năng hoặc hành động..."
              />
              <div className={styles.permissionSummary}>
                <span>{selectedPermissions.length} quyền đang chọn</span>
                <span>{filteredPermissionModules.length} nhóm chức năng</span>
              </div>
            </div>
            <div className={styles.permissionModules}>
              {filteredPermissionModules.map((module) => {
                const moduleKeys = module.permissions.map((permission) => permission.key || permission.code);
                const selectedCount = moduleKeys.filter((key) => selectedPermissions.includes(key)).length;
                const allSelected = moduleKeys.length > 0 && selectedCount === moduleKeys.length;

                return (
                  <details key={module.key} className={styles.permissionModule} open={permissionSearch ? true : undefined}>
                    <summary className={styles.moduleHeader}>
                      <span>
                        <strong>{formatModuleLabel(module.name)}</strong>
                        <small>
                          {selectedCount}/{module.permissions.length} quyền
                        </small>
                      </span>
                    </summary>
                    <div className={styles.moduleActions}>
                      <button
                        type="button"
                        className={styles.inlineAction}
                        disabled={protectedRole || !can("permission.assign") || !module.permissions.length}
                        onClick={() => toggleModulePermissions(module)}
                      >
                        {allSelected ? "Bỏ chọn nhóm" : "Chọn cả nhóm"}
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
                              disabled={protectedRole || !can("permission.assign")}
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
                  </details>
                );
              })}

              {!filteredPermissionModules.length && (
                <div className={styles.emptyRow}>{loading ? "Đang tải danh sách quyền..." : "Không có quyền phù hợp."}</div>
              )}
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Phân vai trò cho người dùng</h2>
                <p className={styles.panelSubtext}>Gán người dùng vào vai trò chuẩn, không tạo thêm vai trò ngoài quy trình.</p>
              </div>
              <button type="button" onClick={saveUserRole} disabled={loading || !can("user.update")}>
                Lưu vai trò người dùng
              </button>
            </div>
            <div className={styles.formStack}>
              <div className={styles.formRow}>
                <label>
                  Tìm người dùng
                  <input
                    value={userSearch}
                    onChange={(event) => setUserSearch(event.target.value)}
                    placeholder="Tìm theo tên hoặc email..."
                  />
                </label>
                <label>
                  Lọc theo vai trò
                  <select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)}>
                    <option value="">Tất cả vai trò</option>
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
                  Người dùng
                  <select value={selectedUserId} onChange={(event) => selectUser(event.target.value)}>
                    <option value="">Chọn người dùng</option>
                    {filteredUsers.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.fullName} - {item.email}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Vai trò
                  <select value={selectedUserRoleId} onChange={(event) => setSelectedUserRoleId(event.target.value)}>
                    <option value="">Chọn vai trò</option>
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
                      {item.status ? ` · ${formatUserStatusLabel(item.status)}` : ""}
                    </span>
                  </button>
                ))}
                {!filteredUsers.length && <div className={styles.emptyRow}>Không tìm thấy người dùng phù hợp.</div>}
              </div>
            </div>
          </div>
        </section>  );
}
