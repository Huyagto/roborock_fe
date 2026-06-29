"use client";

import { hasAnyPermission } from "@/shared/lib/access";
import styles from "./AdminWorkbenchShell.module.css";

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

export default function AdminWorkbenchShell({
  user,
  items = [],
  activeId,
  onSelect,
  onLogout,
  pageTitle,
  renderContent,
}) {
  const visibleItems = items.filter((item) => hasAnyPermission(user, item.permissions));
  const displayName = user?.fullName || user?.email || "Admin";

  return (
    <div className={styles.dashboardLayout}>
      <nav className={styles.sidebar}>
        <div className={styles.logoSection}>
          <div className={styles.logoRow}>
            <div className={styles.logoAvatar}>AD</div>
            <span className={styles.logoName}>RoboPremium</span>
          </div>
          <p className={styles.logoSubcopy}>Quản trị hệ thống và nghiệp vụ back-office</p>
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
            </button>
          ))}
        </div>

        <div className={styles.scopeBox}>
          <span className={styles.scopeLabel}>Phạm vi quản lý</span>
          <p>Module hiển thị theo permission của role và có audit cho các thay đổi quan trọng.</p>
        </div>

        <div className={styles.userSection}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>{getInitials(user)}</div>
            <div className={styles.userText}>
              <span className={styles.userName}>{displayName}</span>
              <span className={styles.userRole}>{user?.role?.name || user?.role || "ADMIN"}</span>
            </div>
          </div>
          <button type="button" className={styles.logoutButton} onClick={onLogout}>
            Đăng xuất
          </button>
        </div>
      </nav>

      <div className={styles.mainArea}>
        <header className={styles.topNav}>
          <h1 className={styles.pageTitle}>{pageTitle || "Workbench"}</h1>
        </header>
        <main className={styles.dashboardCanvas}>{renderContent?.()}</main>
      </div>
    </div>
  );
}
