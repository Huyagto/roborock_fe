"use client";

import { normalizeVietnameseText } from "@/shared/lib/textNormalization";
import { hasAnyPermission } from "@/shared/lib/access";
import styles from "./AdminWorkbenchShell.module.css";

const BRANCH_ROLE_NAMES = new Set([
  "POS_STAFF",
  "CUSTOMER_SERVICE_STAFF",
  "WAREHOUSE_STAFF",
  "TECHNICAL_STAFF",
  "STORE_SUPERVISOR",
]);

const ROLE_LABELS = {
  SYSTEM_ADMIN: "Quản trị hệ thống",
  PRODUCT_MANAGER: "Quản lý sản phẩm",
  OPERATIONS_MANAGER: "Quản lý vận hành",
  BOD: "Ban điều hành",
  STORE_SUPERVISOR: "Giám sát chi nhánh",
  POS_STAFF: "Nhân viên bán hàng",
  CUSTOMER_SERVICE_STAFF: "Chăm sóc khách hàng",
  WAREHOUSE_STAFF: "Nhân viên kho",
  TECHNICAL_STAFF: "Kỹ thuật viên",
};

function getInitials(user) {
  const source = user?.fullName || user?.email || "AD";
  return (
    source
      .split(/[.@\s_-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "AD"
  );
}

function compactBranches(branches) {
  return (Array.isArray(branches) ? branches : [])
    .map((item) => item?.branch || item)
    .filter((item) => item && typeof item === "object");
}

function getAssignedBranches(user, assignedBranches) {
  const scoped = compactBranches(assignedBranches);
  if (scoped.length) return scoped;

  const userBranches = compactBranches(user?.branches || user?.assignedBranches || user?.userBranches);
  if (userBranches.length) return userBranches;

  const singleBranch = user?.branch || user?.assignedBranch || user?.staffProfile?.branch;
  return singleBranch ? [singleBranch] : [];
}

function getRoleName(user) {
  return user?.role?.name || user?.role || "ADMIN";
}

export default function AdminWorkbenchShell({
  user,
  items = [],
  activeId,
  onSelect,
  onLogout,
  pageTitle,
  assignedBranches = [],
  currentBranchId = "",
  renderContent,
}) {
  const visibleItems = items.filter((item) => hasAnyPermission(user, item.permissions));
  const displayName = user?.fullName || user?.email || "Admin";
  const roleName = getRoleName(user);
  const branches = getAssignedBranches(user, assignedBranches);
  const currentBranch = branches.find((branch) => String(branch.id) === String(currentBranchId)) || branches[0];
  const hasBranchContext = BRANCH_ROLE_NAMES.has(roleName) || branches.length > 0;
  const branchName = branches.length > 1 && !currentBranchId
    ? `${branches.length} chi nhánh được gán`
    : normalizeVietnameseText(currentBranch?.name || user?.branchName || "Chưa gắn chi nhánh");
  const logoInitials = hasBranchContext ? getInitials(user) : "AD";

  return (
    <div className={styles.dashboardLayout}>
      <nav className={styles.sidebar}>
        <div className={styles.logoSection}>
          <div className={styles.logoRow}>
            <div className={styles.logoAvatar}>{logoInitials}</div>
            <span className={styles.logoName}>RoboPremium</span>
          </div>
          <p className={styles.logoSubcopy}>
            {hasBranchContext ? "Công việc tại chi nhánh" : "Quản trị và vận hành hệ thống"}
          </p>
        </div>

        <div className={styles.navList}>
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.navItem} ${activeId === item.id ? styles.navItemActive : ""}`}
              onClick={() => onSelect?.(item.id)}
            >
              <span className={styles.navDot} />
              <span className={`${styles.navLabel} ${activeId === item.id ? styles.navLabelActive : ""}`}>
                {item.label}
              </span>
              {item.badge ? <span className={styles.navBadge}>{item.badge}</span> : null}
            </button>
          ))}
        </div>

        <div className={styles.scopeBox}>
          <span className={styles.scopeLabel}>Phạm vi quản lý</span>
          <p>
            {hasBranchContext
              ? "Chỉ hiển thị công việc thuộc chi nhánh được phân công."
              : "Chỉ hiển thị công việc thuộc phạm vi được giao."}
          </p>
        </div>

        <div className={styles.userSection}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>{getInitials(user)}</div>
            <div className={styles.userText}>
              <span className={styles.userName}>{displayName}</span>
              <span className={styles.userRole}>{ROLE_LABELS[roleName] || roleName}</span>
            </div>
          </div>
          <button type="button" className={styles.logoutButton} onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      </nav>

      <div className={styles.mainArea}>
        <header className={styles.topNav}>
          <div>
            <h1 className={styles.pageTitle}>{pageTitle || "Workbench"}</h1>
          </div>
          {hasBranchContext ? (
            <div className={styles.branchBadge}>
              <span>Chi nhánh</span>
              <strong>{branchName}</strong>
            </div>
          ) : null}
        </header>
        <main className={styles.dashboardCanvas}>{renderContent?.()}</main>
      </div>
    </div>
  );
}
