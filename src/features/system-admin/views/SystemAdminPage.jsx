"use client";

import AccessManagementPage from "@/features/permissions/views/AccessManagementPage/AccessManagementPage";
import SystemLogsSection from "@/features/system-admin/sections/SystemLogsSection";
import SystemUsersSection from "@/features/system-admin/sections/SystemUsersSection";
import SystemBranchesSection from "@/features/system-admin/sections/SystemBranchesSection";
import useSystemAdminController from "@/features/system-admin/hooks/useSystemAdminController";
import AdminWorkbenchShell from "@/shared/ui/admin/AdminWorkbenchShell";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

const SYSTEM_ITEMS = [
  { id: "users", label: "Người dùng", permissions: ["user.read", "user.update"] },
  { id: "access", label: "Role & permission", permissions: ["role.read", "permission.assign"] },
  { id: "branches", label: "Chi nhánh", permissions: ["branch.read", "branch.create", "branch.update"] },
  { id: "logs", label: "System log", permissions: ["audit_log.read"] },
];

const EMPTY_USER_FORM = {
  fullName: "",
  email: "",
  password: "",
  roleId: "",
  status: "ACTIVE",
  branchIds: [],
};

const EMPTY_USER_EDIT = {
  userId: "",
  fullName: "",
  email: "",
  password: "",
  roleId: "",
  status: "ACTIVE",
  branchIds: [],
};

const EMPTY_BRANCH_FORM = {
  id: "",
  name: "",
  address: "",
  city: "",
  district: "",
  phone: "",
  email: "",
  openingHours: "",
  managerId: "",
  sortOrder: "0",
  status: "ACTIVE",
};

const EMPTY_PAGINATION = { page: 1, limit: 20, total: 0, totalPages: 1 };

function dateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function Table({ columns, rows, emptyText = "Chưa có dữ liệu." }) {
  if (!rows.length) return <div className={styles.emptyBox}>{emptyText}</div>;

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id || JSON.stringify(row)}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? "-"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaginationControls({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalItems <= pageSize) return null;

  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <div className={styles.paginationBar}>
      <span>{firstItem}-{lastItem} / {totalItems}</span>
      <div className={styles.paginationActions}>
        <button type="button" onClick={() => onPageChange(1)} disabled={page === 1}>Đầu</button>
        <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1}>Trước</button>
        <strong>{page} / {totalPages}</strong>
        <button type="button" onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}>Sau</button>
        <button type="button" onClick={() => onPageChange(totalPages)} disabled={page === totalPages}>Cuối</button>
      </div>
    </div>
  );
}

export default function SystemAdminPage() {
  const {
    user, logout, activeId, setActiveId, loading, message, error, pageTitle,
    managerOptions, assignableRoles, canAssignBranchesForRole, branches, users,
    userForm, setUserForm, userEdit, setUserEdit, branchForm, setBranchForm,
    loginLogs, activityLogs, errorLogs, loginLogPagination, activityLogPagination,
    errorLogPagination, setLoginLogPage, setActivityLogPage, setErrorLogPage,
    submitUserCreate, toggleUserBranch, saveUserEdit, cancelUserEdit, startUserEdit,
    toggleUserStatus, submitBranch, startBranchEdit, toggleBranchStatus,
  } = useSystemAdminController({
    SYSTEM_ITEMS, EMPTY_USER_FORM, EMPTY_USER_EDIT, EMPTY_BRANCH_FORM, EMPTY_PAGINATION,
  });
  return (
    <AdminWorkbenchShell
      user={user}
      items={SYSTEM_ITEMS}
      activeId={activeId}
      onSelect={setActiveId}
      onLogout={logout}
      pageTitle={pageTitle}
      renderContent={() => (
        <section className={styles.page}>
          {message ? <div className={styles.successBox}>{message}</div> : null}
          {error ? <div className={styles.errorBox}>{error}</div> : null}
          {activeId === "users" ? <SystemUsersSection Table={Table} userForm={userForm} setUserForm={setUserForm} assignableRoles={assignableRoles} canAssignBranchesForRole={canAssignBranchesForRole} branches={branches} submitUserCreate={submitUserCreate} loading={loading} users={users} userEdit={userEdit} setUserEdit={setUserEdit} toggleUserBranch={toggleUserBranch} saveUserEdit={saveUserEdit} cancelUserEdit={cancelUserEdit} startUserEdit={startUserEdit} toggleUserStatus={toggleUserStatus} /> : null}
          {activeId === "access" ? <AccessManagementPage initialView="roles" userGroup="all" hideLogout /> : null}
          {activeId === "branches" ? <SystemBranchesSection Table={Table} branchForm={branchForm} setBranchForm={setBranchForm} managerOptions={managerOptions} submitBranch={submitBranch} loading={loading} branches={branches} startBranchEdit={startBranchEdit} toggleBranchStatus={toggleBranchStatus} /> : null}
          {activeId === "logs" ? <SystemLogsSection Table={Table} PaginationControls={PaginationControls} dateTime={dateTime} loginLogs={loginLogs} loginLogPagination={loginLogPagination} setLoginLogPage={setLoginLogPage} activityLogs={activityLogs} activityLogPagination={activityLogPagination} setActivityLogPage={setActivityLogPage} errorLogs={errorLogs} errorLogPagination={errorLogPagination} setErrorLogPage={setErrorLogPage} /> : null}
        </section>
      )}
    />
  );
}
