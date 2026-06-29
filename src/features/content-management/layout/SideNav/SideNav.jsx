import { CONTENT_MANAGEMENT_FEATURES } from "@/features/content-management/config/contentManagementNavigation";
import { hasPermission } from "@/shared/lib/access";
import styles from "./SideNav.module.css";

function getInitials(user) {
  const source = user?.fullName || user?.email || "PM";
  return (
    source
      .split(/[.@\s_-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "PM"
  );
}

export default function SideNav({ activeLabel = "overview", onSelect = () => {}, onLogout, user }) {
  const initials = getInitials(user);
  const displayName = user?.fullName || user?.email || "Product Manager";
  const navItems = CONTENT_MANAGEMENT_FEATURES.filter((item) => {
    if (item.permissions?.length) return item.permissions.some((permission) => hasPermission(user, permission));
    if (!item.permission) return true;
    return hasPermission(user, item.permission);
  });

  return (
    <nav className={styles.sidebar}>
      <div className={styles.logoSection}>
        <div className={styles.logoRow}>
          <div className={styles.logoAvatar}>PM</div>
          <span className={styles.logoName}>RoboPremium</span>
        </div>
        <p className={styles.logoSubcopy}>CMS cho noi dung website client</p>
      </div>

      <div className={styles.navList}>
        {navItems.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`${styles.navItem} ${activeLabel === item.key ? styles.navItemActive : ""}`}
            onClick={() => onSelect(item.key)}
          >
            <span className={styles.navDot} />
            <span className={`${styles.navLabel} ${activeLabel === item.key ? styles.navLabelActive : ""}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>

      <div className={styles.scopeBox}>
        <span className={styles.scopeLabel}>Phạm vi được phép sửa</span>
        <p>Sản phẩm, danh mục, banner, video và nội dung section đã được dev định nghĩa sẵn.</p>
      </div>

      <div className={styles.userSection}>
        <div className={styles.userInfo}>
          <div className={styles.userAvatar}>{initials}</div>
          <div className={styles.userText}>
            <span className={styles.userName}>{displayName}</span>
            <span className={styles.userRole}>{user?.role || "PRODUCT_MANAGER"}</span>
          </div>
        </div>
        <button type="button" className={styles.logoutButton} onClick={onLogout}>
          Đăng xuất
        </button>
      </div>
    </nav>
  );
}
