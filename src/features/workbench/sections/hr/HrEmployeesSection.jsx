import styles from "../../views/RoleWorkbenchPage.module.css";

export default function HrEmployeesSection({
  loading,
  branches,
  hrUserForm,
  setHrUserForm,
  hrAssignableRoleOptions,
  submitHrUserCreate,
  hrEmployeeBranchFilter,
  setHrEmployeeBranchFilter,
  hrVisibleUsers,
  employeeEdit,
  setEmployeeEdit,
  startEmployeeEdit,
  cancelEmployeeEdit,
  toggleEmployeeBranch,
  saveEmployeeEdit,
  toggleEmployeeStatus,
  Table,
  getUserStatusLabel,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo tài khoản nhân viên</h2>
            <p>HR tạo tài khoản mới, gán vai trò và phân công chi nhánh ngay khi onboarding.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Họ tên
            <input value={hrUserForm.fullName} onChange={(event) => setHrUserForm((current) => ({ ...current, fullName: event.target.value }))} />
          </label>
          <label>
            Email
            <input value={hrUserForm.email} onChange={(event) => setHrUserForm((current) => ({ ...current, email: event.target.value }))} />
          </label>
          <label>
            Mật khẩu khởi tạo
            <input type="password" value={hrUserForm.password} onChange={(event) => setHrUserForm((current) => ({ ...current, password: event.target.value }))} />
          </label>
          <label>
            Vai trò
            <select value={hrUserForm.roleId} onChange={(event) => setHrUserForm((current) => ({ ...current, roleId: event.target.value }))}>
              <option value="">Chọn role</option>
              {hrAssignableRoleOptions.map((role) => (
                <option key={role.id} value={role.id}>{role.name}</option>
              ))}
            </select>
          </label>
          <label>
            Trạng thái làm việc
            <select value={hrUserForm.status} onChange={(event) => setHrUserForm((current) => ({ ...current, status: event.target.value }))}>
              <option value="ACTIVE">Đang làm việc</option>
              <option value="INACTIVE">Tạm ngưng</option>
              <option value="BANNED">Khóa tài khoản</option>
            </select>
          </label>
          <div className={styles.fullSpan}>
            <span>Chi nhánh phụ trách</span>
            <div className={styles.checkboxGrid}>
              {branches.map((branch) => {
                const checked = hrUserForm.branchIds.includes(Number(branch.id));
                return (
                  <label key={branch.id} className={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setHrUserForm((current) => ({
                        ...current,
                        branchIds: checked
                          ? current.branchIds.filter((item) => item !== Number(branch.id))
                          : [...current.branchIds, Number(branch.id)],
                      }))}
                    />
                    <span>
                      <strong>{branch.name}</strong>
                      <small>{[branch.city, branch.district].filter(Boolean).join(" / ") || "Chi nhánh"}</small>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          <div className={styles.formActions}>
            <button type="button" onClick={submitHrUserCreate} disabled={loading}>Tạo tài khoản</button>
          </div>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Danh sách nhân sự toàn hệ thống</h2>
            <p>HR có thể xem toàn bộ nhân viên, lọc theo chi nhánh, cập nhật thông tin, role và trạng thái.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label>
            Lọc theo chi nhánh
            <select value={hrEmployeeBranchFilter} onChange={(event) => setHrEmployeeBranchFilter(event.target.value)}>
              <option value="">Tất cả chi nhánh</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.name}</option>
              ))}
            </select>
          </label>
        </div>
        <Table
          rows={hrVisibleUsers}
          columns={[
            {
              key: "fullName",
              label: "Họ tên",
              render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                <input
                  className={styles.inlineSelect}
                  value={employeeEdit.fullName}
                  onChange={(event) => setEmployeeEdit((current) => ({ ...current, fullName: event.target.value }))}
                />
              ) : row.fullName,
            },
            {
              key: "email",
              label: "Email",
              render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                <input
                  className={styles.inlineSelect}
                  value={employeeEdit.email}
                  onChange={(event) => setEmployeeEdit((current) => ({ ...current, email: event.target.value }))}
                />
              ) : row.email,
            },
            {
              key: "role",
              label: "Role",
              render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                <select
                  className={styles.inlineSelect}
                  value={employeeEdit.roleId}
                  onChange={(event) => setEmployeeEdit((current) => ({ ...current, roleId: event.target.value }))}
                >
                  {hrAssignableRoleOptions.map((role) => (
                    <option key={role.id} value={role.id}>{role.name}</option>
                  ))}
                </select>
              ) : row.role?.name || "-",
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                <select
                  className={styles.inlineSelect}
                  value={employeeEdit.status}
                  onChange={(event) => setEmployeeEdit((current) => ({ ...current, status: event.target.value }))}
                >
                  <option value="ACTIVE">Đang làm việc</option>
                  <option value="INACTIVE">Tạm ngưng</option>
                  <option value="BANNED">Khóa tài khoản</option>
                </select>
              ) : getUserStatusLabel(row.status),
            },
            {
              key: "branches",
              label: "Chi nhánh",
              render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                <div className={styles.checkboxGrid}>
                  {branches.map((branch) => (
                    <label key={branch.id} className={styles.checkboxItem}>
                      <input
                        type="checkbox"
                        checked={employeeEdit.branchIds.includes(Number(branch.id))}
                        onChange={() => toggleEmployeeBranch(branch.id)}
                      />
                      <span>{branch.name}</span>
                    </label>
                  ))}
                </div>
              ) : row.branches?.map((branch) => branch.name).join(", ") || "-",
            },
            {
              key: "password",
              label: "Reset mật khẩu",
              render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                <input
                  className={styles.inlineSelect}
                  type="password"
                  placeholder="Để trống nếu không đổi"
                  value={employeeEdit.password}
                  onChange={(event) => setEmployeeEdit((current) => ({ ...current, password: event.target.value }))}
                />
              ) : "-",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {String(row.id) === String(employeeEdit.userId) ? (
                    <>
                      <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.roleId}>Lưu</button>
                      <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>Hủy</button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => startEmployeeEdit(row)} disabled={loading}>Sửa</button>
                      <button type="button" onClick={() => toggleEmployeeStatus(row)} disabled={loading}>{row.status === "ACTIVE" ? "Khóa" : "Mở khóa"}</button>
                    </>
                  )}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có danh sách nhân sự."
        />
      </section>
    </section>
  );
}

