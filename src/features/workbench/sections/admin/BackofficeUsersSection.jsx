import { normalizeWorkbenchData } from "@/features/workbench/utils/workbenchShared";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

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
  const allowedViews = ["list", ...(allowEditUsers ? ["create"] : []), ...(canUseSupervisorViews ? ["kpi"] : [])];
  const [view, setView] = useTaskView(allowedViews, "list");
  const displayUsers = allowEditUsers ? visibleUsers : scopedUsers;
  const userColumns = [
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
        <select
          className={styles.inlineSelect}
          value={String(employeeEdit.branchIds[0] || "")}
          onChange={(event) => toggleEmployeeBranch(event.target.value)}
        >
          <option value="">Chọn chi nhánh</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{branch.name}</option>
          ))}
        </select>
      ) : row.branches?.map((branch) => normalizeWorkbenchData(branch.name)).join(", ") || "-",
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
  ];

  if (allowEditUsers) {
    userColumns.push(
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
        ),
      },
    );
  }

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng quản lý nhân sự"
        items={[
          { id: "list", label: `Danh sách nhân sự (${displayUsers.length})` },
          ...(allowEditUsers ? [{ id: "create", label: "Tạo tài khoản" }] : []),
          ...(canUseSupervisorViews ? [{ id: "kpi", label: "KPI nhân viên" }] : []),
        ]}
        onSelect={setView}
      />

      {allowEditUsers && view === "create" ? (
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
              <span>Chi nhánh làm việc</span>
              <select
                value={String(userCreateForm.branchIds[0] || "")}
                onChange={(event) => setUserCreateForm((current) => ({
                  ...current,
                  branchIds: event.target.value ? [Number(event.target.value)] : [],
                }))}
              >
                <option value="">Chọn chi nhánh</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} - {[branch.city, branch.district].filter(Boolean).join(" / ")}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formActions}>
              <button type="button" onClick={submitUserCreate} disabled={loading}>Tạo tài khoản</button>
            </div>
          </div>
        </section>
      ) : null}

      {view === "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tài khoản hệ thống</h2>
            <p>{canUseSupervisorViews ? "Tài khoản trong phạm vi chi nhánh." : "Danh sách user backoffice đang hoạt động trong hệ thống."}</p>
          </div>
        </div>
        {canUseSupervisorViews ? (
          <div className={styles.inventoryDetailHint}>Supervisor chỉ xem danh sách tài khoản. Nếu cần chỉnh tài khoản nhân viên thì liên hệ admin.</div>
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
          columns={userColumns}
          emptyText="Chưa có danh sách nhân sự."
        />
      </section> : null}

      {canUseSupervisorViews && view === "kpi" ? (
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
