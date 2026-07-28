import { formatModuleLabel, formatRoleLabel } from "../../logic/access-management-page/accessManagementModel";
import styles from "../../styles/access-management-page/AccessManagementPage.module.css";

export default function AccessRolePermissionsView({ access, actions, permissionState, roleState }) {
  const { can, loading, protectedRole } = access;
  const { savePermissions, selectRole, toggleModulePermissions, togglePermission } = actions;
  const { filteredPermissionModules, permissionSearch, selectedPermissions, selectedRole, setPermissionSearch } = permissionState;
  const { filteredRoles, roleSearch, roles, selectedRoleId, setRoleSearch } = roleState;

  return (
    <section className={styles.grid} aria-label="Phân quyền theo vai trò">
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div><h2>Chọn vai trò</h2><p className={styles.panelSubtext}>Chọn một vai trò để xem và chỉnh quyền.</p></div><span>{roles.length}</span>
        </div>
        <div className={styles.panelBody}><input className={styles.toolbarInput} value={roleSearch} onChange={(event) => setRoleSearch(event.target.value)} placeholder="Tìm vai trò…" aria-label="Tìm vai trò để phân quyền" /></div>
        <div className={styles.list}>
          {filteredRoles.map((role) => (
            <button key={role.id} type="button" className={`${styles.listItem} ${String(role.id) === String(selectedRoleId) ? styles.listItemActive : ""}`} onClick={() => selectRole(role)}>
              <div className={styles.roleTopRow}><strong>{formatRoleLabel(role.name)}</strong><span className={styles.roleBadge}>{role.roleGroupLabel || role.category}</span></div>
              <small>{role.permissions?.length || 0} quyền</small>
            </button>
          ))}
          {!filteredRoles.length ? <div className={styles.emptyRow}>Không tìm thấy vai trò phù hợp.</div> : null}
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div><h2>Quyền của vai trò</h2><p className={styles.panelSubtext}>{selectedRole ? `Đang chỉnh vai trò ${formatRoleLabel(selectedRole.name)}` : "Chọn vai trò để gán quyền."}</p></div>
          {protectedRole ? <span className={styles.protectedNotice}>Vai trò hệ thống được bảo vệ</span> : <button type="button" onClick={savePermissions} disabled={loading || !can("permission.assign")}>Lưu thay đổi</button>}
        </div>
        <div className={styles.panelBody}>
          <input className={styles.toolbarInput} value={permissionSearch} onChange={(event) => setPermissionSearch(event.target.value)} placeholder="Tìm quyền, nhóm chức năng hoặc hành động…" aria-label="Tìm quyền" />
          <div className={styles.permissionSummary}><span>{selectedPermissions.length} quyền đang chọn</span><span>{filteredPermissionModules.length} nhóm chức năng</span></div>
        </div>
        <div className={styles.permissionModules}>
          {filteredPermissionModules.map((module) => {
            const moduleKeys = module.permissions.map((permission) => permission.key || permission.code);
            const selectedCount = moduleKeys.filter((key) => selectedPermissions.includes(key)).length;
            const allSelected = moduleKeys.length > 0 && selectedCount === moduleKeys.length;
            return (
              <details key={module.key} className={styles.permissionModule} open={permissionSearch ? true : undefined}>
                <summary className={styles.moduleHeader}><span><strong>{formatModuleLabel(module.name)}</strong><small>{selectedCount}/{module.permissions.length} quyền</small></span></summary>
                <div className={styles.moduleActions}><button type="button" className={styles.inlineAction} disabled={protectedRole || !can("permission.assign") || !module.permissions.length} onClick={() => toggleModulePermissions(module)}>{allSelected ? "Bỏ chọn nhóm" : "Chọn cả nhóm"}</button></div>
                <div className={styles.permissionGrid}>
                  {module.permissions.map((permission) => {
                    const key = permission.key || permission.code;
                    return <label key={key} className={styles.permissionItem}><input type="checkbox" checked={selectedPermissions.includes(key)} disabled={protectedRole || !can("permission.assign")} onChange={() => togglePermission(key)} /><span><strong>{permission.actionKey || key}</strong><small>{permission.name || permission.description || key}</small><code className={styles.permissionCode}>{key}</code></span></label>;
                  })}
                </div>
              </details>
            );
          })}
          {!filteredPermissionModules.length ? <div className={styles.emptyRow}>{loading ? "Đang tải danh sách quyền…" : "Không có quyền phù hợp."}</div> : null}
        </div>
      </div>
    </section>
  );
}
