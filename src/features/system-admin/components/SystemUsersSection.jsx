import { useMemo, useState } from "react";
import styles from "@/features/system-admin/styles/SystemAdmin.module.css";
import useTaskView from "@/shared/hooks/useTaskView";

const STATUS_LABELS = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Tạm ngưng",
  BANNED: "Đã khóa",
};

const ROLE_LABELS = {
  SYSTEM_ADMIN: "Quản trị hệ thống",
  PRODUCT_MANAGER: "Quản lý sản phẩm",
  OPERATIONS_MANAGER: "Quản lý vận hành",
  BOD: "Ban điều hành",
  STORE_SUPERVISOR: "Giám sát chi nhánh",
  POS_STAFF: "Nhân viên bán hàng",
  CUSTOMER_SERVICE_STAFF: "Chăm sóc khách hàng",
  TECHNICAL_STAFF: "Kỹ thuật viên",
  WAREHOUSE_STAFF: "Nhân viên kho",
};

const GENERIC_ROLE_NAMES = new Set([
  "Warehouse Staff",
  "Technical Staff",
  "Customer Service Staff",
  "POS Staff",
  "POS Staff Quan 1",
  "POS Staff Quan 7",
  "Warehouse Staff Quan 1",
  "Warehouse Staff Quan 7",
  "Store Supervisor Quan 1",
  "Store Supervisor Quan 7",
]);

function getUserDisplayName(user) {
  if (GENERIC_ROLE_NAMES.has(String(user.fullName || "").trim())) {
    return ROLE_LABELS[user.role?.name] || user.fullName;
  }
  return user.fullName;
}

export default function SystemUsersSection({ Table, userForm, setUserForm, assignableRoles, canAssignBranchesForRole, branches, submitUserCreate, loading, users, userEdit, setUserEdit, toggleUserBranch, saveUserEdit, cancelUserEdit, startUserEdit, toggleUserStatus }) {
  const [view, setView] = useTaskView(["list", "create"]);
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const activeBranches = useMemo(() => branches.filter((branch) => branch.status === "ACTIVE"), [branches]);
  const roleFilterOptions = useMemo(() => Array.from(new Map(users
    .filter((item) => item.role?.name)
    .map((item) => [item.role.name, item.role])).values()), [users]);
  const visibleUsers = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("vi");
    return users.filter((item) => {
      if (roleFilter !== "ALL" && item.role?.name !== roleFilter) return false;
      if (branchFilter !== "ALL" && !item.branches?.some((branch) => String(branch.id) === branchFilter)) return false;
      if (!keyword) return true;
      return [getUserDisplayName(item), item.fullName, item.email, ROLE_LABELS[item.role?.name]]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase("vi").includes(keyword));
    });
  }, [branchFilter, roleFilter, search, users]);
  return (
    <section className={styles.stack}>
      {view === "create" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tạo tài khoản người dùng</h2>
            <p>Tạo tài khoản nội bộ và gán đúng vai trò, chi nhánh làm việc.</p>
          </div><button type="button" onClick={() => setView("list")}>Quay lại danh sách</button>
        </div>
        <div className={styles.formGrid}>
          <label>Họ tên<input value={userForm.fullName} onChange={(event) => setUserForm((current) => ({ ...current, fullName: event.target.value }))} /></label>
          <label>Email<input value={userForm.email} onChange={(event) => setUserForm((current) => ({ ...current, email: event.target.value }))} /></label>
          <label>Mật khẩu<input type="password" value={userForm.password} onChange={(event) => setUserForm((current) => ({ ...current, password: event.target.value }))} /></label>
          <label>
            Vai trò
            <select value={userForm.roleId} onChange={(event) => setUserForm((current) => ({ ...current, roleId: event.target.value, branchIds: [] }))}>
              <option value="">Chọn vai trò</option>
              {assignableRoles.map((role) => <option key={role.id} value={role.id}>{ROLE_LABELS[role.name] || role.name}</option>)}
            </select>
          </label>
          <label>
            Trạng thái
            <select value={userForm.status} onChange={(event) => setUserForm((current) => ({ ...current, status: event.target.value }))}>
              {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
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
                {activeBranches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
              </select>
            </div>
          ) : null}
          <div className={styles.formActions}>
            <button type="button" onClick={submitUserCreate} disabled={loading}>Tạo tài khoản</button>
          </div>
        </div>
      </section> : null}

      {view === "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Quản lý tài khoản người dùng</h2>
            <p>Chỉnh sửa vai trò, trạng thái và chi nhánh của tài khoản nội bộ.</p>
          </div><button type="button" onClick={() => setView("create")}>Tạo tài khoản</button>
        </div>
        <div className={styles.compactToolbar}>
          <div className={styles.userFilters}>
            <label className={styles.searchField}>
              <span>Tìm tài khoản</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tên, email hoặc vai trò…" />
            </label>
            <label className={styles.filterField}>
              <span>Chi nhánh</span>
              <select value={branchFilter} onChange={(event) => setBranchFilter(event.target.value)}>
                <option value="ALL">Tất cả chi nhánh</option>
                {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
              </select>
            </label>
            <label className={styles.filterField}>
              <span>Vai trò</span>
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                <option value="ALL">Tất cả vai trò</option>
                {roleFilterOptions.map((role) => <option key={role.name} value={role.name}>{ROLE_LABELS[role.name] || role.name}</option>)}
              </select>
            </label>
          </div>
          <span className={styles.resultCount}>{visibleUsers.length}/{users.length} tài khoản</span>
        </div>
        <Table
          loading={loading}
          rows={visibleUsers}
          columns={[
            {
              key: "fullName",
              label: "Họ tên",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? <input className={styles.inlineSelect} value={userEdit.fullName} onChange={(event) => setUserEdit((current) => ({ ...current, fullName: event.target.value }))} />
                : getUserDisplayName(row),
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
              label: "Vai trò",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? (
                  <select className={styles.inlineSelect} value={userEdit.roleId} onChange={(event) => setUserEdit((current) => ({ ...current, roleId: event.target.value, branchIds: [] }))}>
                    {assignableRoles.map((role) => <option key={role.id} value={role.id}>{ROLE_LABELS[role.name] || role.name}</option>)}
                  </select>
                )
                : ROLE_LABELS[row.role?.name] || row.role?.name || "-",
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => String(row.id) === String(userEdit.userId)
                ? (
                  <select className={styles.inlineSelect} value={userEdit.status} onChange={(event) => setUserEdit((current) => ({ ...current, status: event.target.value }))}>
                    {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                )
                : STATUS_LABELS[row.status] || row.status,
            },
            {
              key: "branches",
              label: "Chi nhánh",
              render: (row) => String(row.id) === String(userEdit.userId) && canAssignBranchesForRole(userEdit.roleId)
                ? (
                  <select className={styles.inlineSelect} value={String(userEdit.branchIds[0] || "")} onChange={(event) => toggleUserBranch(event.target.value)}>
                    <option value="">Chọn chi nhánh</option>
                    {activeBranches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                  </select>
                )
                : row.branches?.map((branch) => branch.name).join(", ") || "-",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {row.role?.name === "SYSTEM_ADMIN" ? <span className={styles.protectedLabel}>Được bảo vệ</span> : null}
                  {String(row.id) === String(userEdit.userId) ? (
                    <>
                      <button type="button" onClick={saveUserEdit} disabled={loading}>Lưu</button>
                      <button type="button" onClick={cancelUserEdit} disabled={loading}>Hủy</button>
                    </>
                  ) : row.role?.name !== "SYSTEM_ADMIN" ? (
                    <>
                      <button type="button" onClick={() => startUserEdit(row)} disabled={loading}>Sửa</button>
                      <button type="button" className={styles.secondaryRowAction} onClick={() => toggleUserStatus(row)} disabled={loading}>{row.status === "ACTIVE" ? "Khóa" : "Mở khóa"}</button>
                    </>
                  ) : null}
                </div>
              ),
            },
          ]}
          emptyText="Chưa có tài khoản nào."
        />
      </section> : null}
    </section>
  );
}
