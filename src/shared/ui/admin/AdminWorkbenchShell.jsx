"use client";

import { hasAnyPermission } from "@/shared/lib/access";
import BrandMark from "@/shared/ui/branding/BrandMark";
import styles from "./AdminWorkbenchShell.module.css";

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

const BRANCH_USER_ROLES = new Set([
  "STORE_SUPERVISOR",
  "POS_STAFF",
  "CUSTOMER_SERVICE_STAFF",
  "WAREHOUSE_STAFF",
  "TECHNICAL_STAFF",
]);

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

function getRoleName(user) {
  return user?.role?.name || user?.role || "ADMIN";
}

export default function AdminWorkbenchShell({
  user,
  items = [],
  activeId,
  onSelect,
  onLogout,
  renderContent,
}) {
  const visibleItems = items.filter((item) => hasAnyPermission(user, item.permissions));
  const roleName = getRoleName(user);
  const roleLabel = ROLE_LABELS[roleName] || "Nhân viên";
  const accountEmail = BRANCH_USER_ROLES.has(roleName) ? user?.email : null;

  return (
    <div className={styles.dashboardLayout}>
      <nav className={styles.sidebar} aria-label="Chức năng làm việc">
        <div className={styles.brandHeader}>
          <BrandMark className={styles.brandLogo} />
          <strong className={styles.brandName}>RoboPremium</strong>
        </div>

        <div className={styles.navList}>
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={activeId === item.id ? "page" : undefined}
              className={`${styles.navItem} ${activeId === item.id ? styles.navItemActive : ""}`}
              onClick={() => onSelect?.(item.id)}
            >
              <span className={`${styles.navLabel} ${activeId === item.id ? styles.navLabelActive : ""}`}>
                {item.label}
              </span>
              {item.badge ? <span className={styles.navBadge}>{item.badge}</span> : null}
            </button>
          ))}
        </div>

        <div className={styles.userSection}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>{getInitials({ fullName: roleLabel })}</div>
            <div className={styles.userText}>
              <span className={styles.userRole}>{roleLabel}</span>
              {accountEmail ? <span className={styles.userEmail} title={accountEmail}>{accountEmail}</span> : null}
            </div>
          </div>
          <button type="button" className={styles.logoutButton} onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      </nav>

      <div className={styles.mainArea}>
        <main className={styles.dashboardCanvas}>{renderContent?.()}</main>
      </div>
    </div>
  );
}
