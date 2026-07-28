import { formatRoleLabel, formatUserStatusLabel } from "../../logic/access-management-page/accessManagementModel";
import styles from "../../styles/access-management-page/AccessManagementPage.module.css";

export default function AccessRoleAssignmentsView({ access, actions, roleState, userState }) {
  const { can, loading } = access;
  const { saveUserRole, selectUser } = actions;
  const { filteredRoles, roleSearch, roles, setRoleSearch } = roleState;
  const {
    assignableRoles,
    filteredUsers,
    selectedUserId,
    selectedUserRoleId,
    setSelectedUserRoleId,
    setUserRoleFilter,
    setUserSearch,
    userRoleFilter,
    userSearch,
  } = userState;

  return (
    <section className={styles.rolePageGrid} aria-label="Quản lý vai trò">
      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div><h2>Danh mục vai trò</h2><p className={styles.panelSubtext}>Các vai trò chuẩn đang được sử dụng trong hệ thống.</p></div>
          <span>{roles.length}</span>
        </div>
        <div className={styles.panelBody}>
          <input className={styles.toolbarInput} value={roleSearch} onChange={(event) => setRoleSearch(event.target.value)} placeholder="Tìm vai trò…" aria-label="Tìm vai trò" />
        </div>
        <div className={styles.list}>
          {filteredRoles.map((role) => (
            <div key={role.id} className={styles.roleCatalogItem}>
              <div className={styles.roleTopRow}>
                <strong>{formatRoleLabel(role.name)}</strong>
                <span className={styles.roleBadge}>{role.roleGroupLabel || role.category}</span>
              </div>
              <small>{role.permissions?.length || 0} quyền</small>
            </div>
          ))}
          {!filteredRoles.length ? <div className={styles.emptyRow}>{loading ? "Đang tải danh mục vai trò…" : "Không tìm thấy vai trò phù hợp."}</div> : null}
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHeader}>
          <div><h2>Gán vai trò cho người dùng</h2><p className={styles.panelSubtext}>Chọn tài khoản và vai trò phù hợp, không thay đổi cấu hình quyền tại màn này.</p></div>
          <button type="button" onClick={saveUserRole} disabled={loading || !can("user.update") || !selectedUserId || !selectedUserRoleId}>Lưu vai trò</button>
        </div>
        <div className={styles.formStack}>
          <div className={styles.formRow}>
            <label>Tìm người dùng<input value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder="Tìm theo tên hoặc email…" /></label>
            <label>Lọc theo vai trò<select value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)}><option value="">Tất cả vai trò</option>{roles.map((role) => <option key={role.id} value={role.name}>{formatRoleLabel(role.name)}</option>)}</select></label>
          </div>
          <div className={styles.formRow}>
            <label>Người dùng<select value={selectedUserId} onChange={(event) => selectUser(event.target.value)}><option value="">Chọn người dùng</option>{filteredUsers.map((item) => <option key={item.id} value={item.id}>{item.fullName} - {item.email}</option>)}</select></label>
            <label>Vai trò<select value={selectedUserRoleId} onChange={(event) => setSelectedUserRoleId(event.target.value)}><option value="">Chọn vai trò</option>{assignableRoles.map((role) => <option key={role.id} value={role.id}>{formatRoleLabel(role.name)}</option>)}</select></label>
          </div>
          <div className={styles.userList}>
            {filteredUsers.map((item) => (
              <button key={item.id} type="button" className={`${styles.userCard} ${String(item.id) === String(selectedUserId) ? styles.userCardActive : ""}`} onClick={() => selectUser(String(item.id))}>
                <strong>{item.fullName}</strong><small>{item.email}</small>
                <span>{formatRoleLabel(item.role?.name || "")}{item.status ? ` · ${formatUserStatusLabel(item.status)}` : ""}</span>
              </button>
            ))}
            {!filteredUsers.length ? <div className={styles.emptyRow}>{loading ? "Đang tải danh sách người dùng…" : "Không tìm thấy người dùng phù hợp."}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
