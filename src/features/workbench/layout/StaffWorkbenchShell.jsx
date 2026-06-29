"use client";

import { Bell, Building2, LogOut } from "lucide-react";
import { hasAnyPermission } from "@/shared/lib/access";
import styles from "./StaffWorkbenchShell.module.css";

function roleLabel(user) {
  return user?.role?.name || user?.role || "STAFF";
}

function compactBranches(branches) {
  return (Array.isArray(branches) ? branches : [])
    .map((item) => item?.branch || item)
    .filter((item) => item && typeof item === "object");
}

function getAssignedBranches(user, scopedBranches) {
  const scoped = compactBranches(scopedBranches);
  if (scoped.length) return scoped;

  const userBranches = compactBranches(user?.branches || user?.assignedBranches || user?.userBranches);
  if (userBranches.length) return userBranches;

  const singleBranch = user?.branch || user?.assignedBranch || user?.staffProfile?.branch;
  return singleBranch ? [singleBranch] : [];
}

export default function StaffWorkbenchShell({
  user,
  items = [],
  activeId,
  onSelect,
  onLogout,
  pageTitle,
  assignedBranches = [],
  renderContent,
}) {
  const visibleItems = items.filter((item) => hasAnyPermission(user, item.permissions));
  const branches = getAssignedBranches(user, assignedBranches);
  const branch = branches[0];
  const branchName = branches.length > 1
    ? branches.map((item) => item.name).filter(Boolean).join(", ")
    : branch?.name || user?.branchName || "Chưa gắn chi nhánh";
  const branchAddress = branches.length > 1
    ? `${branches.length} chi nhánh được gán`
    : branch?.address || [branch?.district, branch?.city].filter(Boolean).join(" / ") || "Chưa gắn địa chỉ chi nhánh";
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
