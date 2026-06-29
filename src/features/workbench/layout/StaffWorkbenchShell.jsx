"use client";

import { Bell, Building2, Clock3, LogOut } from "lucide-react";
import { hasAnyPermission } from "@/shared/lib/access";
import styles from "./StaffWorkbenchShell.module.css";

function roleLabel(user) {
  return user?.role?.name || user?.role || "STAFF";
}

export default function StaffWorkbenchShell({
  user,
  items = [],
  activeId,
  onSelect,
  onLogout,
  pageTitle,
  renderContent,
}) {
  const visibleItems = items.filter((item) => hasAnyPermission(user, item.permissions));
  const branch = user?.branches?.[0] || user?.branch;
  const branchName = branch?.name || "Chi nhánh làm việc";
  const branchAddress = branch?.address || "Ch?a g?n ??a ch? chi nh?nh";
  const displayName = user?.fullName || user?.name || user?.email || "Nhân viên";

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brandSection}>
          <div className={styles.brandRow}>
            <div className={styles.brandLogo}>
              <span className={styles.brandLogoText}>R</span>
            </div>
            <div className={styles.brandInfo}>
              <span className={styles.brandName}>BRANCH OPERATIONS</span>
              <span className={styles.brandVersion}>STAFF WORKBENCH</span>
            </div>
          </div>
        </div>

        <section className={styles.branchCard}>
          <span>
            <Building2 size={15} strokeWidth={2.2} />
            CHI NHÁNH LÀM VIỆC
          </span>
          <strong>{branchName}</strong>
          <p>{branchAddress}</p>
        </section>

        <nav className={styles.mainNav}>
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.navLink} ${activeId === item.id ? styles.navLinkActive : ""}`}
                onClick={() => onSelect?.(item.id)}
              >
                <span className={styles.navIcon}>{Icon ? <Icon size={17} strokeWidth={2} /> : null}</span>
                <span className={styles.navLabel}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={styles.utilityNav}>
          <button type="button" className={styles.utilityLink}>
            <span className={styles.navIcon}><Bell size={17} strokeWidth={2} /></span>
            <span className={styles.navLabel}>Thông báo</span>
          </button>
          <button type="button" className={styles.utilityLink} onClick={onLogout}>
            <span className={styles.navIcon}><LogOut size={17} strokeWidth={2} /></span>
            <span className={styles.navLabel}>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topBar}>
          <div className={styles.shiftStatus}>
            <strong>ĐANG MỞ CA</strong>
            <span>|</span>
            <small>Ca chiều</small>
            <span>|</span>
            <Clock3 size={15} strokeWidth={2} />
            <small>09g 00p</small>
          </div>
          <div className={styles.userCluster}>
            <button type="button" className={styles.iconButton} aria-label="Thông báo">
              <Bell size={17} strokeWidth={2} />
            </button>
            <div className={styles.userBadge}>
              <span>{displayName}</span>
              <strong>{roleLabel(user)}</strong>
            </div>
          </div>
        </header>
        <main className={styles.canvas}>{renderContent?.()}</main>
      </div>
    </div>
  );
}
