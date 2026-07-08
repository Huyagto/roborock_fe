import styles from "../../views/RoleWorkbenchPage.module.css";

export default function BackofficeUsersSection({
  canUpdateUsers,
  canUseSupervisorViews,
  loading,
  scopedUsers,
  branches,
  employeeEdit,
  setEmployeeEdit,
  startEmployeeEdit,
  cancelEmployeeEdit,
  toggleEmployeeBranch,
  saveEmployeeEdit,
  toggleEmployeeStatus,
  userRoleOptions,
  userCreateForm,
  setUserCreateForm,
  submitUserCreate,
  userBranchFilter,
  setUserBranchFilter,
  visibleUsers,
  Table,
  supervisorEmployeeSalesRows,
  money,
  getUserStatusLabel,
}) {
  const allowEditUsers = canUpdateUsers && !canUseSupervisorViews;
  const displayUsers = allowEditUsers ? visibleUsers : scopedUsers;

  return (
    <section className={styles.stack}>
      {allowEditUsers ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo tài khoản nhân viên</h2>
              <p>System admin tạo user mới, gán vai trò và phân công chi nhánh ngay tại đây.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Họ tên
              <input value={userCreateForm.fullName} onChange={(event) => setUserCreateForm((current) => ({ ...current, fullName: event.target.value }))} />
            </label>
            <label>
              Email
              <input value={userCreateForm.email} onChange={(event) => setUserCreateForm((current) => ({ ...current, email: event.target.value }))} />
            </label>
            <label>
              Mật khẩu khởi tạo
              <input type="password" value={userCreateForm.password} onChange={(event) => setUserCreateForm((current) => ({ ...current, password: event.target.value }))} />
            </label>
            <label>
              Vai trò
              <select value={userCreateForm.roleId} onChange={(event) => setUserCreateForm((current) => ({ ...current, roleId: event.target.value }))}>
                <option value="">Chọn role</option>
                {userRoleOptions.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </label>
            <label>
              Trạng thái
              <select value={userCreateForm.status} onChange={(event) => setUserCreateForm((current) => ({ ...current, status: event.target.value }))}>
                <option value="ACTIVE">Đang làm việc</option>
                <option value="INACTIVE">Tạm ngưng</option>
                <option value="BANNED">Khóa tài khoản</option>
              </select>
            </label>
            <div className={styles.fullSpan}>
              <span>Chi nhánh phụ trách</span>
              <div className={styles.checkboxGrid}>
                {branches.map((branch) => {
                  const checked = userCreateForm.branchIds.includes(Number(branch.id));
                  return (
                    <label key={branch.id} className={styles.checkboxItem}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setUserCreateForm((current) => ({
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
              <button type="button" onClick={submitUserCreate} disabled={loading}>Tạo tài khoản</button>
            </div>
          </div>
        </section>
      ) : null}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Nhân sự hệ thống</h2>
            <p>{canUseSupervisorViews ? "Nhân sự trong phạm vi chi nhánh." : "Danh sách user backoffice đang hoạt động trong hệ thống."}</p>
          </div>
        </div>
        {canUseSupervisorViews ? (
          <div className={styles.inventoryDetailHint}>Supervisor chỉ xem danh sách nhân sự. Nếu cần chỉnh tài khoản nhân viên thì liên hệ admin.</div>
        ) : null}
        {allowEditUsers ? (
          <div className={styles.formGrid}>
            <label>
              Lọc theo chi nhánh
              <select value={userBranchFilter} onChange={(event) => setUserBranchFilter(event.target.value)}>
                <option value="">Tất cả chi nhánh</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>{branch.name}</option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
        <Table
          rows={displayUsers}
          columns={[
            {
              key: "fullName",
              label: "Họ tên",
              render: (row) => allowEditUsers && String(row.id) === String(employeeEdit.userId) ? (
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
              render: (row) => allowEditUsers && String(row.id) === String(employeeEdit.userId) ? (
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
              render: (row) => allowEditUsers && String(row.id) === String(employeeEdit.userId) ? (
                <select
                  className={styles.inlineSelect}
                  value={employeeEdit.roleId}
                  onChange={(event) => setEmployeeEdit((current) => ({ ...current, roleId: event.target.value }))}
                >
                  {userRoleOptions.map((role) => (
                    <option key={role.id} value={role.id}>{role.name}</option>
                  ))}
                </select>
              ) : row.role?.name || "-",
            },
            {
              key: "branches",
              label: "Chi nhánh",
              render: (row) => allowEditUsers && String(row.id) === String(employeeEdit.userId) ? (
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
              key: "status",
              label: "Trạng thái",
              render: (row) => allowEditUsers && String(row.id) === String(employeeEdit.userId) ? (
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
              key: "password",
              label: "Reset mật khẩu",
              render: (row) => allowEditUsers && String(row.id) === String(employeeEdit.userId) ? (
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
              render: (row) => allowEditUsers ? (
                <div className={styles.inlineActions}>
                  {String(row.id) === String(employeeEdit.userId) ? (
                    <>
                      <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.roleId}>
                        Lưu
                      </button>
                      <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => startEmployeeEdit(row)} disabled={loading}>
                        Sửa
                      </button>
                      <button type="button" onClick={() => toggleEmployeeStatus(row)} disabled={loading}>
                        {row.status === "ACTIVE" ? "Khóa" : "Mở khóa"}
                      </button>
                    </>
                  )}
                </div>
              ) : "-",
            },
          ]}
          emptyText="Chưa có danh sách nhân sự."
        />
      </section>

      {canUseSupervisorViews ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>KPI và báo cáo bán hàng theo nhân viên</h2>
              <p>Tổng hợp số đơn, doanh thu và tỷ lệ đơn chờ xử lý của từng nhân viên tại chi nhánh.</p>
            </div>
          </div>
          <Table
            rows={supervisorEmployeeSalesRows}
            columns={[
              { key: "staffName", label: "Nhân viên" },
              { key: "totalOrders", label: "Tổng đơn" },
              { key: "paidOrders", label: "Đơn thành công" },
              { key: "pendingOrders", label: "Chờ xử lý" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
            ]}
            emptyText="Chưa có dữ liệu KPI nhân viên trong chi nhánh."
          />
        </section>
      ) : null}
    </section>
  );
}
