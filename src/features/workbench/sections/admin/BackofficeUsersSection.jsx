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
  saveEmployeeEdit,
  userRoleOptions,
  Table,
  supervisorEmployeeSalesRows,
  money,
}) {
  const allowEditUsers = canUpdateUsers && !canUseSupervisorViews;

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Nhân sự hệ thống</h2>
            <p>{canUseSupervisorViews ? "Nhân sự trong phạm vi chi nhánh." : "Danh sách user backoffice."}</p>
          </div>
        </div>
        {canUseSupervisorViews ? (
          <div className={styles.inventoryDetailHint}>Supervisor chỉ xem danh sách nhân sự. Nếu cần chỉnh tài khoản nhân viên thì liên hệ admin.</div>
        ) : null}
        <Table
          rows={scopedUsers}
          columns={[
            { key: "fullName", label: "Họ tên" },
            { key: "email", label: "Email" },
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
                <select
                  className={styles.inlineSelect}
                  value={employeeEdit.branchIds[0] || ""}
                  onChange={(event) => setEmployeeEdit((current) => ({
                    ...current,
                    branchIds: event.target.value ? [Number(event.target.value)] : [],
                  }))}
                >
                  <option value="">Chưa gán chi nhánh</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              ) : row.branches?.map((branch) => branch.name).join(", ") || "-",
            },
            { key: "status", label: "Trạng thái" },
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
                    <button type="button" onClick={() => startEmployeeEdit(row)} disabled={loading}>
                      Sửa
                    </button>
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
