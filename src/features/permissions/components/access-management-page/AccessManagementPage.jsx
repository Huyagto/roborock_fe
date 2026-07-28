"use client";

import { LogOut } from "lucide-react";

import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import AccessAuditView from "./AccessAuditView";
import AccessRoleAssignmentsView from "./AccessRoleAssignmentsView";
import AccessRolePermissionsView from "./AccessRolePermissionsView";
import styles from "../../styles/access-management-page/AccessManagementPage.module.css";
import useAccessManagementController from "../../logic/access-management-page/useAccessManagementController";

export default function AccessManagementPage({
  initialView = "roles", userGroup = "all", hideLogout = false, embedded = false,
  showAuditView = true, accessMode = "permissions",
}) {
  const controller = useAccessManagementController({ initialView, userGroup, showAuditView, accessMode });
  if (!controller.user) return null;
  if (!controller.canManageAccess && !controller.canViewAudit) {
    return <main className={styles.page}><section className={styles.emptyState}><span>Không được phép truy cập</span><h1>Không có quyền xem trang này</h1><p>Tài khoản hiện tại chưa có quyền phù hợp để vào khu vực quản trị hệ thống.</p></section></main>;
  }
  if (!embedded && !controller.modeReady) return <AppRouteLoading variant="admin" fullscreen immediate />;
  const PageElement = embedded ? "section" : "main";

  return (
    <PageElement className={`${styles.page} ${embedded ? styles.embeddedPage : ""}`}>
      {!embedded ? <header className={styles.header}>
        <div><span>Quản trị hệ thống</span><h1>Phân quyền và nhật ký</h1><p>Quản lý vai trò, quyền truy cập, phân vai trò cho người dùng và theo dõi nhật ký hệ thống.</p></div>
        {!hideLogout ? <button type="button" className={styles.logoutButton} onClick={controller.logout}><LogOut size={16} strokeWidth={1.9} />Đăng xuất</button> : null}
      </header> : null}

      {showAuditView ? <div className={styles.viewTabs}>
        {controller.canManageAccess ? <button type="button" className={controller.activeView === "roles" ? styles.viewTabActive : styles.viewTab} onClick={() => controller.setActiveView("roles")}>Phân quyền</button> : null}
        {controller.canViewAudit ? <button type="button" className={controller.activeView === "audit" ? styles.viewTabActive : styles.viewTab} onClick={() => controller.setActiveView("audit")}>Nhật ký hệ thống</button> : null}
      </div> : null}

      {controller.message ? <div className={styles.successBox}>{controller.message}</div> : null}
      {controller.error ? <div className={styles.errorBox}>{controller.error}</div> : null}

      {controller.activeView === "roles" && controller.canManageAccess && accessMode === "roles" ? <AccessRoleAssignmentsView {...controller.roleAssignments} /> : null}
      {controller.activeView === "roles" && controller.canManageAccess && accessMode === "permissions" ? <AccessRolePermissionsView {...controller.rolePermissions} /> : null}
      {controller.activeView === "audit" && controller.canViewAudit ? <AccessAuditView {...controller.audit} /> : null}
    </PageElement>
  );
}
