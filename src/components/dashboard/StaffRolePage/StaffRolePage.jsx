"use client";

import {
  Bell,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Headphones,
  LayoutDashboard,
  LogOut,
  Package,
  PackageCheck,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Truck,
  UserCheck,
  Wrench,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/login/AuthContext";
import { getDashboardPathForRole, getStaffRoleKey } from "../roleAccess";

import styles from "./StaffRolePage.module.css";

const ROLE_CONFIGS = {
  "pos-staff": {
    roleName: "POS Staff",
    defaultSection: "sales",
    sidebarItems: [
      { id: "sales", label: "Bán hàng", icon: ShoppingBag },
      { id: "checkout", label: "Thanh toán", icon: CreditCard },
      { id: "orders", label: "Đơn tại quầy", icon: ReceiptText },
      { id: "customers", label: "Khách hàng", icon: UserCheck },
      { id: "shift", label: "Ca làm việc", icon: ClipboardCheck },
    ],
  },
  "service-staff": {
    roleName: "Service Staff",
    defaultSection: "tickets",
    sidebarItems: [
      { id: "tickets", label: "Phiếu hỗ trợ", icon: Headphones },
      { id: "warranty", label: "Bảo hành", icon: ShieldCheck },
      { id: "appointments", label: "Lịch hẹn", icon: ClipboardList },
      { id: "handover", label: "Bàn giao", icon: PackageCheck },
      { id: "reports", label: "Báo cáo dịch vụ", icon: LayoutDashboard },
    ],
  },
  "tech-staff": {
    roleName: "Tech Staff",
    defaultSection: "repairs",
    sidebarItems: [
      { id: "repairs", label: "Sửa chữa", icon: Wrench },
      { id: "diagnostics", label: "Chẩn đoán", icon: Stethoscope },
      { id: "parts", label: "Linh kiện", icon: Package },
      { id: "quality", label: "Kiểm định", icon: ClipboardCheck },
      { id: "settings", label: "Thiết lập kỹ thuật", icon: Settings },
    ],
  },
  "warehouse-staff": {
    roleName: "Warehouse Staff",
    defaultSection: "inventory",
    sidebarItems: [
      { id: "inventory", label: "Tồn kho", icon: Package },
      { id: "inbound", label: "Nhập hàng", icon: Truck },
      { id: "outbound", label: "Xuất hàng", icon: PackageCheck },
      { id: "stocktake", label: "Kiểm kê", icon: ClipboardList },
      { id: "reports", label: "Báo cáo kho", icon: LayoutDashboard },
    ],
  },
};

function StaffContent({ roleName, sectionLabel }) {
  return (
    <section className={styles.contentPanel}>
      <div className={styles.panelHeader}>
        <p className={styles.eyebrow}>{roleName}</p>
        <h2 className={styles.panelTitle}>{sectionLabel}</h2>
        <p className={styles.panelText}>
          Khu vực này dùng chung layout staff. Nội dung nghiệp vụ, bảng dữ liệu và API có thể
          triển khai riêng theo từng mục sidebar.
        </p>
      </div>

      <div className={styles.metricGrid}>
        <article className={styles.metricCard}>
          <span className={styles.metricLabel}>Công việc hôm nay</span>
          <strong className={styles.metricValue}>12</strong>
        </article>
        <article className={styles.metricCard}>
          <span className={styles.metricLabel}>Đang xử lý</span>
          <strong className={styles.metricValue}>4</strong>
        </article>
        <article className={styles.metricCard}>
          <span className={styles.metricLabel}>Hoàn tất</span>
          <strong className={styles.metricValue}>8</strong>
        </article>
      </div>
    </section>
  );
}

export default function StaffRolePage({ role }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const resolvedRole = getStaffRoleKey(user?.role) || role || "pos-staff";
  const config = ROLE_CONFIGS[resolvedRole] ?? ROLE_CONFIGS["pos-staff"];
  const [activeByRole, setActiveByRole] = useState({});
  const activeId = activeByRole[resolvedRole] || config.defaultSection;

  useEffect(() => {
    const targetPath = getDashboardPathForRole(user?.role);
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user?.role]);

  const activeItem = useMemo(
    () => config.sidebarItems.find((item) => item.id === activeId) ?? config.sidebarItems[0],
    [activeId, config.sidebarItems]
  );

  return (
    <div className={styles.dashboardLayout}>
      <aside className={styles.sidebar}>
        <div className={styles.logoSection}>
          <div className={styles.logoRow}>
            <div className={styles.logoAvatar}>R</div>
            <div className={styles.logoText}>
              <span className={styles.logoName}>RoboPremium</span>
              <span className={styles.logoMeta}>Staff Console</span>
            </div>
          </div>
        </div>

        <div className={styles.searchSection}>
          <div className={styles.searchInputWrapper}>
            <Search size={14} strokeWidth={1.8} />
            <span className={styles.searchPlaceholder}>Tìm kiếm...</span>
          </div>
        </div>

        <nav className={styles.navList} aria-label={`${config.roleName} navigation`}>
          {config.sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem.id === item.id;

            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                onClick={() => setActiveByRole((current) => ({ ...current, [resolvedRole]: item.id }))}
              >
                <Icon size={16} strokeWidth={1.9} />
                <span className={`${styles.navLabel} ${isActive ? styles.navLabelActive : ""}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <button type="button" className={styles.navItem}>
            <Bell size={16} strokeWidth={1.9} />
            <span className={styles.navLabel}>Thông báo</span>
          </button>

          <div className={styles.userSection}>
            <div className={styles.userInfo}>
              <div className={styles.userAvatar}>{config.roleName.charAt(0)}</div>
              <div className={styles.userText}>
                <span className={styles.userName}>{config.roleName}</span>
                <span className={styles.userEmail}>{user?.email ?? "staff@robopremium.vn"}</span>
              </div>
            </div>
            <button type="button" className={styles.logoutButton} aria-label="Đăng xuất" onClick={logout}>
              <LogOut size={16} strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topNav}>
          <h1 className={styles.pageTitle}>{activeItem.label}</h1>
        </header>

        <main className={styles.dashboardCanvas}>
          <StaffContent roleName={config.roleName} sectionLabel={activeItem.label} />
        </main>
      </div>
    </div>
  );
}
