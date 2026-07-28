"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { formatDate } from "@/shared/lib/formatters";
import SystemLogsSection from "@/features/system-admin/components/SystemLogsSection";
import SystemUsersSection from "@/features/system-admin/components/SystemUsersSection";
import SystemBranchesSection from "@/features/system-admin/components/SystemBranchesSection";
import useSystemAdminController from "@/features/system-admin/logic/hooks/useSystemAdminController";
import AdminWorkbenchShell from "@/shared/ui/admin/AdminWorkbenchShell";
import styles from "@/features/system-admin/styles/SystemAdmin.module.css";
import { Table, PaginationControls } from "@/shared/ui/admin/AdminDataTable";
import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";

const SYSTEM_ITEMS = [
  { id: "users", label: "Người dùng", permissions: ["user.read", "user.update"] },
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
  managerId: "",
  addressLine: "",
  provinceCode: "",
  wardCode: "",
  status: "ACTIVE",
};

const EMPTY_PAGINATION = { page: 1, limit: 20, total: 0, totalPages: 1 };
const ServerTable = (props) => <Table {...props} paginate={false} />;
const LOG_TYPES = new Set(["login", "activity", "errors"]);

function dateTime(value) {
  return formatDate(value, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SystemAdminPage() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedLogType = searchParams.get("logType");
  const activeLogType = LOG_TYPES.has(requestedLogType) ? requestedLogType : "login";
  const requestedSection = searchParams.get("section");
  const initialActiveId = SYSTEM_ITEMS.some((item) => item.id === requestedSection) ? requestedSection : "users";
  const {
    user, logout, activeId, setActiveId, loading, initialLoading, message, error, clearMessage, clearError, pageTitle,
    managerOptions, assignableRoles, canAssignBranchesForRole, branches, users,
    userForm, setUserForm, userEdit, setUserEdit, branchForm, setBranchForm,
    loginLogs, activityLogs, errorLogs, loginLogPagination, activityLogPagination,
    errorLogPagination, setLoginLogPage, setActivityLogPage, setErrorLogPage,
    logDateFrom, logDateTo, setLogDateFrom, setLogDateTo, clearLogDates,
    submitUserCreate, toggleUserBranch, saveUserEdit, cancelUserEdit, startUserEdit,
    toggleUserStatus, submitBranch, startBranchEdit, resetBranchForm, toggleBranchStatus,
  } = useSystemAdminController({
    SYSTEM_ITEMS, EMPTY_USER_FORM, EMPTY_USER_EDIT, EMPTY_BRANCH_FORM, EMPTY_PAGINATION, activeLogType, initialActiveId,
  });

  useEffect(() => {
    if (requestedSection && SYSTEM_ITEMS.some((item) => item.id === requestedSection) && requestedSection !== activeId) {
      setActiveId(requestedSection);
    }
  }, [activeId, requestedSection, setActiveId]);

  const selectSection = useCallback((nextId) => {
    setActiveId(nextId);
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", nextId);
    params.delete("view");
    params.delete("subview");
    if (nextId === "logs") params.set("logType", activeLogType);
    else params.delete("logType");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }, [activeLogType, pathname, router, searchParams, setActiveId]);

  const selectLogType = useCallback((nextLogType) => {
    if (!LOG_TYPES.has(nextLogType)) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("section", "logs");
    params.set("logType", nextLogType);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }, [pathname, router, searchParams]);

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
          {error ? (
            <div className={`${styles.adminToast} ${styles.adminToastError}`} role="alert" aria-live="assertive">
              <CircleAlert className={styles.adminToastIcon} size={21} aria-hidden="true" />
              <span className={styles.adminToastMessage}>{error}</span>
              <button type="button" className={styles.adminToastClose} onClick={clearError} aria-label="Đóng thông báo lỗi" title="Đóng">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          ) : message ? (
            <div className={styles.adminToast} role="status" aria-live="polite">
              <CircleCheck className={styles.adminToastIcon} size={21} aria-hidden="true" />
              <span className={styles.adminToastMessage}>{message}</span>
              <button type="button" className={styles.adminToastClose} onClick={clearMessage} aria-label="Đóng thông báo" title="Đóng">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          ) : null}
          {activeId === "users" ? <SystemUsersSection Table={Table} userForm={userForm} setUserForm={setUserForm} assignableRoles={assignableRoles} canAssignBranchesForRole={canAssignBranchesForRole} branches={branches} submitUserCreate={submitUserCreate} loading={loading} users={users} userEdit={userEdit} setUserEdit={setUserEdit} toggleUserBranch={toggleUserBranch} saveUserEdit={saveUserEdit} cancelUserEdit={cancelUserEdit} startUserEdit={startUserEdit} toggleUserStatus={toggleUserStatus} /> : null}
          {activeId === "branches" ? <SystemBranchesSection Table={Table} branchForm={branchForm} setBranchForm={setBranchForm} managerOptions={managerOptions} submitBranch={submitBranch} loading={loading} branches={branches} startBranchEdit={startBranchEdit} resetBranchForm={resetBranchForm} toggleBranchStatus={toggleBranchStatus} /> : null}
          {activeId === "logs" ? <SystemLogsSection activeLogType={activeLogType} onLogTypeChange={selectLogType} loading={loading} Table={ServerTable} PaginationControls={PaginationControls} dateTime={dateTime} logDateFrom={logDateFrom} logDateTo={logDateTo} setLogDateFrom={setLogDateFrom} setLogDateTo={setLogDateTo} clearLogDates={clearLogDates} loginLogs={loginLogs} loginLogPagination={loginLogPagination} setLoginLogPage={setLoginLogPage} activityLogs={activityLogs} activityLogPagination={activityLogPagination} setActivityLogPage={setActivityLogPage} errorLogs={errorLogs} errorLogPagination={errorLogPagination} setErrorLogPage={setErrorLogPage} /> : null}
        </section>
      )}
    />
  );
}
