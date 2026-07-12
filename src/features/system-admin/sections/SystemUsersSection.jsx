import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function SystemUsersSection({ Table, userForm, setUserForm, assignableRoles, canAssignBranchesForRole, branches, submitUserCreate, loading, users, userEdit, setUserEdit, toggleUserBranch, saveUserEdit, cancelUserEdit, startUserEdit, toggleUserStatus }) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo tài khoản người dùng</h2>
            <p>System Admin có thể tạo, sửa, khóa và gán role/chi nhánh cho tài khoản backoffice.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>Họ tên<input value={userForm.fullName} onChange={(event) => setUserForm((current) => ({ ...current, fullName: event.target.value }))} /></label>
          <label>Email<input value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} /></label>
          <label>Mật khẩu<input type="password" value={userForm.password} onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))} /></label>
          <label>
            Role
            <select value={userForm.roleId} onChange={(event) => setUserForm((current) => ({ ...current, roleId: event.target.value, branchIds: [] }))}>
              <option value="">Chọn role</option>
              {assignableRoles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
            </select>
          </label>
          <label>
            Trạng thái
            <select value={userForm.status} onChange={(event) => setUserForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="BANNED">BANNED</option>
            </select>
          </label>
          {canAssignBranchesForRole(userForm.roleId) ? (
            <div className={styles.fullSpan}>
              <span>Chi nhánh làm việc</span>
              <select
                value={String(userForm.branchIds[0] || "")}
                onChange={(event) => setUserForm((current) => ({
                  ...current,
                  branchIds: event.target.value ? [Number(event.target.value)] : [],
                }))}
              >
                <option value="">Chọn chi nhánh</option>
                {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
              </select>
            </div>
          ) : null}
          <div className={styles.formActions}>
            <button type="button" onClick={submitUserCreate} disabled={loading}>Tạo tài khoản</button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý tài khoản người dùng</h2>
            <p>Chỉnh sửa hồ sơ, role, trạng thái và chi nhánh của toàn bộ user backoffice.</p>
          </div>
        </div>
        <Table
          rows={users}
          columns={[
            {
              key: "fullName",
              label: "Họ tên",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? <input className={styles.inlineSelect} value={userEdit.fullName} onChange={(event) => setUserEdit((current) => ({ ...current, fullName: event.target.value }))} />
                : row.fullName,
            },
            {
              key: "email",
              label: "Email",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? <input className={styles.inlineSelect} value={userEdit.email} onChange={(event) => setUserEdit((current) => ({ ...current, email: event.target.value }))} />
                : row.email,
            },
            {
              key: "role",
              label: "Role",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? (
                  <select className={styles.inlineSelect} value={userEdit.roleId} onChange={(event) => setUserEdit((current) => ({ ...current, roleId: event.target.value, branchIds: [] }))}>
                    {assignableRoles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                  </select>
                )
                : row.role?.name || "-",
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? (
                  <select className={styles.inlineSelect} value={userEdit.status} onChange={(event) => setUserEdit((current) => ({ ...current, status: event.target.value }))}>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="BANNED">BANNED</option>
                  </select>
                )
                : row.status,
            },
            {
              key: "branches",
              label: "Chi nhánh",
              render: (row) => String(row.id) === String(userEdit.userId) && canAssignBranchesForRole(userEdit.roleId)
                ? (
                  <select className={styles.inlineSelect} value={String(userEdit.branchIds[0] || "")} onChange={(event) => toggleUserBranch(event.target.value)}>
                    <option value="">Chọn chi nhánh</option>
                    {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                  </select>
                )
                : row.branches?.map((branch) => branch.name).join(", ") || "-",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {String(row.id) === String(userEdit.userId) ? (
                    <>
                      <button type="button" onClick={saveUserEdit} disabled={loading}>Lưu</button>
                      <button type="button" onClick={cancelUserEdit} disabled={loading}>Hủy</button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => startUserEdit(row)} disabled={loading}>Sửa</button>
                      <button type="button" onClick={() => toggleUserStatus(row)} disabled={loading}>{row.status === "ACTIVE" ? "Khóa" : "Mở khóa"}</button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có tài khoản nào."
        />
      </section>
    </section>
  );
}
