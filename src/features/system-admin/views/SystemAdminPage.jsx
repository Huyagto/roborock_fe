"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AccessManagementPage from "@/features/permissions/views/AccessManagementPage/AccessManagementPage";
import SystemLogsSection from "@/features/system-admin/sections/SystemLogsSection";
import SystemUsersSection from "@/features/system-admin/sections/SystemUsersSection";
import SystemBranchesSection from "@/features/system-admin/sections/SystemBranchesSection";
import useSystemAdminController from "@/features/system-admin/hooks/useSystemAdminController";
import AdminWorkbenchShell from "@/shared/ui/admin/AdminWorkbenchShell";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { Table, PaginationControls } from "@/features/workbench/components/WorkbenchPrimitives";
import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";

const SYSTEM_ITEMS = [
  { id: "users", label: "Người dùng", permissions: ["user.read", "user.update"] },
  { id: "roles", label: "Vai trò", permissions: ["role.read", "user.read", "user.update"] },
  { id: "permissions", label: "Phân quyền", permissions: ["role.read", "permission.assign"] },
  { id: "branches", label: "Chi nhánh", permissions: ["branch.read", "branch.create", "branch.update"] },
  { id: "logs", label: "Nhật ký hệ thống", permissions: ["audit_log.read"] },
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
const ServerTable = (props) => <Table {...props} paginate={false} />;
const LOG_TYPES = new Set(["login", "activity", "errors"]);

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

export default function SystemAdminPage() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLogType = searchParams.get("logType");
  const activeLogType = LOG_TYPES.has(requestedLogType) ? requestedLogType : "login";
  const {
    user, logout, activeId, setActiveId, loading, initialLoading, message, error, pageTitle,
    managerOptions, assignableRoles, canAssignBranchesForRole, branches, users,
    userForm, setUserForm, userEdit, setUserEdit, branchForm, setBranchForm,
    loginLogs, activityLogs, errorLogs, loginLogPagination, activityLogPagination,
    errorLogPagination, setLoginLogPage, setActivityLogPage, setErrorLogPage,
    submitUserCreate, toggleUserBranch, saveUserEdit, cancelUserEdit, startUserEdit,
    toggleUserStatus, submitBranch, startBranchEdit, toggleBranchStatus,
  } = useSystemAdminController({
    SYSTEM_ITEMS, EMPTY_USER_FORM, EMPTY_USER_EDIT, EMPTY_BRANCH_FORM, EMPTY_PAGINATION, activeLogType,
  });
  const rawRequestedSection = searchParams.get("section");
  const requestedSection = rawRequestedSection === "access" ? "roles" : rawRequestedSection;

  useEffect(() => {
    if (requestedSection && SYSTEM_ITEMS.some((item) => item.id === requestedSection) && requestedSection !== activeId) {
      setActiveId(requestedSection);
    }
  }, [activeId, requestedSection, setActiveId]);

  useEffect(() => {
    if (rawRequestedSection !== "access") return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", "roles");
    params.delete("view");
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [pathname, rawRequestedSection, router, searchParams]);

  const selectSection = useCallback((nextId) => {
    setActiveId(nextId);
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", nextId);
    params.delete("view");
    params.delete("subview");
    if (nextId === "logs") params.set("logType", activeLogType);
    else params.delete("logType");
    window.history.pushState(window.history.state, "", `${pathname}?${params.toString()}`);
  }, [activeLogType, pathname, searchParams, setActiveId]);

  const selectLogType = useCallback((nextLogType) => {
    if (!LOG_TYPES.has(nextLogType)) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", "logs");
    params.set("logType", nextLogType);
    window.history.pushState(window.history.state, "", `${pathname}?${params.toString()}`);
  }, [pathname, searchParams]);

  if (initialLoading) {
    return <AppRouteLoading variant="admin" fullscreen immediate />;
  }

  return (
    <AdminWorkbenchShell
      user={user}
      items={SYSTEM_ITEMS}
      activeId={activeId}
      onSelect={selectSection}
      onLogout={logout}
      pageTitle={pageTitle}
      renderContent={() => (
        <section className={styles.page}>
          {message ? <div className={styles.successBox}>{message}</div> : null}
          {error ? <div className={styles.errorBox}>{error}</div> : null}
          {activeId === "users" ? <SystemUsersSection Table={Table} userForm={userForm} setUserForm={setUserForm} assignableRoles={assignableRoles} canAssignBranchesForRole={canAssignBranchesForRole} branches={branches} submitUserCreate={submitUserCreate} loading={loading} users={users} userEdit={userEdit} setUserEdit={setUserEdit} toggleUserBranch={toggleUserBranch} saveUserEdit={saveUserEdit} cancelUserEdit={cancelUserEdit} startUserEdit={startUserEdit} toggleUserStatus={toggleUserStatus} /> : null}
          {["roles", "permissions"].includes(activeId) ? <AccessManagementPage initialView="roles" accessMode={activeId} userGroup="all" hideLogout embedded showAuditView={false} /> : null}
          {activeId === "branches" ? <SystemBranchesSection Table={Table} branchForm={branchForm} setBranchForm={setBranchForm} managerOptions={managerOptions} submitBranch={submitBranch} loading={loading} branches={branches} startBranchEdit={startBranchEdit} toggleBranchStatus={toggleBranchStatus} /> : null}
          {activeId === "logs" ? <SystemLogsSection activeLogType={activeLogType} onLogTypeChange={selectLogType} loading={loading} Table={ServerTable} PaginationControls={PaginationControls} dateTime={dateTime} loginLogs={loginLogs} loginLogPagination={loginLogPagination} setLoginLogPage={setLoginLogPage} activityLogs={activityLogs} activityLogPagination={activityLogPagination} setActivityLogPage={setActivityLogPage} errorLogs={errorLogs} errorLogPagination={errorLogPagination} setErrorLogPage={setErrorLogPage} /> : null}
        </section>
      )}
    />
  );
}
