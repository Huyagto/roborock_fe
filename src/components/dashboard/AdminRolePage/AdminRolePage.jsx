"use client";

import {
  BarChart3,
  Bell,
  Boxes,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  FileText,
  Gauge,
  Headphones,
  LayoutDashboard,
  LogOut,
  Megaphone,
  PackageCheck,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/components/login/AuthContext";
import AlertsCard from "@/features/product-manager/overview/components/AlertsCard";
import GlobalActionBar from "@/features/product-manager/overview/components/GlobalActionBar";
import ProjectsSection from "@/features/product-manager/overview/components/ProjectsSection";
import RecentPreviewsCard from "@/features/product-manager/overview/components/RecentPreviewsCard";
import UsageCard from "@/features/product-manager/overview/components/UsageCard";
import { getAdminRoleKey, getDashboardPathForRole } from "../roleAccess";

import styles from "./AdminRolePage.module.css";

const ROLE_CONFIGS = {
  "product-manager": {
    roleName: "Product Manager",
    defaultSection: "products",
    sidebarItems: [
      { id: "products", label: "Sản phẩm", icon: Boxes },
      { id: "catalog", label: "Danh mục", icon: ClipboardList },
      { id: "inventory", label: "Tồn kho", icon: PackageCheck },
      { id: "analytics", label: "Phân tích", icon: BarChart3 },
      { id: "settings", label: "Thiết lập", icon: Settings },
    ],
  },
  "system-admin": {
    roleName: "System Admin",
    defaultSection: "overview",
    sidebarItems: [
      { id: "overview", label: "Tổng quan hệ thống", icon: LayoutDashboard },
      { id: "users", label: "Người dùng", icon: UsersRound },
      { id: "roles", label: "Phân quyền", icon: ShieldCheck },
      { id: "logs", label: "Nhật ký hệ thống", icon: FileText },
      { id: "settings", label: "Cấu hình", icon: Settings },
    ],
  },
  hr: {
    roleName: "HR Admin",
    defaultSection: "employees",
    sidebarItems: [
      { id: "employees", label: "Nhân sự", icon: UsersRound },
      { id: "attendance", label: "Chấm công", icon: ClipboardList },
      { id: "payroll", label: "Bảng lương", icon: WalletCards },
      { id: "recruitment", label: "Tuyển dụng", icon: BriefcaseBusiness },
      { id: "reports", label: "Báo cáo", icon: BarChart3 },
    ],
  },
  bdo: {
    roleName: "BDO Admin",
    defaultSection: "partners",
    sidebarItems: [
      { id: "partners", label: "Đối tác", icon: Building2 },
      { id: "campaigns", label: "Chiến dịch", icon: Megaphone },
      { id: "leads", label: "Khách hàng tiềm năng", icon: Headphones },
      { id: "contracts", label: "Hợp đồng", icon: FileText },
      { id: "performance", label: "Hiệu suất", icon: Gauge },
    ],
  },
};

function ProductManagerContent() {
  return (
    <>
      <GlobalActionBar />
      <div className={styles.contentGrid}>
        <div className={styles.leftColumn}>
          <UsageCard />
          <AlertsCard />
          <RecentPreviewsCard />
        </div>
        <div className={styles.rightColumn}>
          <ProjectsSection />
        </div>
      </div>
    </>
  );
}

function PlaceholderContent({ roleName, sectionLabel }) {
  return (
    <section className={styles.placeholderPanel}>
      <div>
        <p className={styles.eyebrow}>{roleName}</p>
        <h2 className={styles.placeholderTitle}>{sectionLabel}</h2>
        <p className={styles.placeholderText}>
          Khu vực nội dung cho mục này đã dùng chung layout admin. Có thể nối API và bảng dữ liệu
          riêng theo từng sidebar ở bước tiếp theo.
        </p>
      </div>
    </section>
  );
}

function renderContent(role, roleName, activeItem) {
  if (role === "product-manager" && activeItem.id === "products") {
    return <ProductManagerContent />;
  }

  return <PlaceholderContent roleName={roleName} sectionLabel={activeItem.label} />;
}

export default function AdminRolePage({ role }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const resolvedRole = getAdminRoleKey(user?.role) || role || "system-admin";
  const config = ROLE_CONFIGS[resolvedRole] ?? ROLE_CONFIGS["system-admin"];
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
            <span className={styles.logoName}>RoboPremium</span>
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
                <span className={styles.userEmail}>{user?.email ?? "admin@robopremium.vn"}</span>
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
          {renderContent(resolvedRole, config.roleName, activeItem)}
        </main>
      </div>
    </div>
  );
}
