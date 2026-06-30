"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import { useAuth } from "@/components/login/AuthContext";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";

import styles from "./page.module.css";

const NAV_ITEMS = [
  {
    id: "personal",
    label: "Thông tin cá nhân",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14.25 15.75V14.25C14.25 13.4544 13.9339 12.6913 13.3713 12.1287C12.8087 11.5661 12.0456 11.25 11.25 11.25H6.75C5.95435 11.25 5.19129 11.5661 4.62868 12.1287C4.06607 12.6913 3.75 13.4544 3.75 14.25V15.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 8.25C10.6569 8.25 12 6.90685 12 5.25C12 3.59315 10.6569 2.25 9 2.25C7.34315 2.25 6 3.59315 6 5.25C6 6.90685 7.34315 8.25 9 8.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "addresses",
    label: "Địa chỉ đã lưu",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9.45075 16.3492C10.8457 15.1447 15 11.2448 15 7.5C15 5.9087 14.3679 4.38258 13.2426 3.25736C12.1174 2.13214 10.5913 1.5 9 1.5C7.4087 1.5 5.88258 2.13214 4.75736 3.25736C3.63214 4.38258 3 5.9087 3 7.5C3 11.2448 7.15425 15.1447 8.54925 16.3492C8.67921 16.447 8.8374 16.4998 9 16.4998C9.1626 16.4998 9.32079 16.447 9.45075 16.3492Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 9.75C10.2426 9.75 11.25 8.74264 11.25 7.5C11.25 6.25736 10.2426 5.25 9 5.25C7.75736 5.25 6.75 6.25736 6.75 7.5C6.75 8.74264 7.75736 9.75 9 9.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "security",
    label: "Bảo mật",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 9.75009C15 13.5001 12.375 15.3751 9.255 16.4626C9.09162 16.518 8.91415 16.5153 8.7525 16.4551C5.625 15.3751 3 13.5001 3 9.75009V4.50009C3 4.30118 3.07902 4.11042 3.21967 3.96976C3.36032 3.82911 3.55109 3.75009 3.75 3.75009C5.25 3.75009 7.125 2.85009 8.43 1.71009C8.58889 1.57434 8.79102 1.49976 9 1.49976C9.20898 1.49976 9.41111 1.57434 9.57 1.71009C10.8825 2.85759 12.75 3.75009 14.25 3.75009C14.4489 3.75009 14.6397 3.82911 14.7803 3.96976C14.921 4.11042 15 4.30118 15 4.50009V9.75009Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6.75 9L8.25 10.5L11.25 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "notifications",
    label: "Cài đặt thông báo",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7.70045 15.75C7.83211 15.978 8.02146 16.1674 8.24949 16.299C8.47751 16.4306 8.73616 16.4999 8.99945 16.4999C9.26274 16.4999 9.5214 16.4306 9.74942 16.299C9.97744 16.1674 10.1668 15.978 10.2985 15.75M2.44595 11.4945C2.34798 11.6019 2.28332 11.7354 2.25984 11.8789C2.23637 12.0223 2.25509 12.1695 2.31373 12.3025C2.37237 12.4356 2.4684 12.5487 2.59014 12.6281C2.71188 12.7075 2.85409 12.7499 2.99945 12.75H14.9995C15.1448 12.7501 15.287 12.7079 15.4089 12.6286C15.5307 12.5493 15.6268 12.4363 15.6856 12.3034C15.7444 12.1705 15.7633 12.0233 15.74 11.8798C15.7167 11.7364 15.6523 11.6028 15.5545 11.4952C14.557 10.467 13.4995 9.37425 13.4995 6C13.4995 4.80653 13.0253 3.66193 12.1814 2.81802C11.3375 1.97411 10.1929 1.5 8.99945 1.5C7.80598 1.5 6.66139 1.97411 5.81747 2.81802C4.97356 3.66193 4.49945 4.80653 4.49945 6C4.49945 9.37425 3.4412 10.467 2.44595 11.4945Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const DotsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.9987 8.66659C8.36689 8.66659 8.66536 8.36811 8.66536 7.99992C8.66536 7.63173 8.36689 7.33325 7.9987 7.33325C7.63051 7.33325 7.33203 7.63173 7.33203 7.99992C7.33203 8.36811 7.63051 8.66659 7.9987 8.66659Z" stroke="#9CA3AF" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.9987 3.99996C8.36689 3.99996 8.66536 3.70148 8.66536 3.33329C8.66536 2.9651 8.36689 2.66663 7.9987 2.66663C7.63051 2.66663 7.33203 2.9651 7.33203 3.33329C7.33203 3.70148 7.63051 3.99996 7.9987 3.99996Z" stroke="#9CA3AF" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.9987 13.3333C8.36689 13.3333 8.66536 13.0349 8.66536 12.6667C8.66536 12.2985 8.36689 12 7.9987 12C7.63051 12 7.33203 12.2985 7.33203 12.6667C7.33203 13.0349 7.63051 13.3333 7.9987 13.3333Z" stroke="#9CA3AF" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`${styles.toggle} ${checked ? styles.toggleOn : styles.toggleOff}`}
    >
      <span className={styles.toggleThumb} />
    </button>
  );
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState("personal");
  const [twoFactor, setTwoFactor] = useState(true);
  const [notifPromo, setNotifPromo] = useState(true);
  const [notifOrder, setNotifOrder] = useState(true);
  const [notifDevice, setNotifDevice] = useState(false);

  const addresses = [
    {
      id: 1,
      type: "home",
      label: "Nhà riêng",
      isDefault: true,
      address: "Số 123 Đường Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
    },
    {
      id: 2,
      type: "office",
      label: "Văn phòng",
      isDefault: false,
      address: "Tòa nhà Bitexco, Số 2 Hải Triều, Quận 1, TP. Hồ Chí Minh",
    },
  ];

  return (
    <>
      <CustomerNavbar />
      <main className={styles.page}>
        <div className={styles.container}>
          {/* Page header */}
          <header className={styles.pageHeader}>
            <div className={styles.headerText}>
              <h1 className={styles.pageTitle}>Hồ sơ khách hàng</h1>
              <p className={styles.pageSubtitle}>
                Quản lý thông tin cá nhân và thiết lập tài khoản Precision Robotics của bạn.
              </p>
            </div>
            <div className={styles.headerActions}>
              <Link href="/orders" className={styles.actionBtn}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <g clipPath="url(#cart-clip)">
                    <path d="M4.66536 12.8333C4.98753 12.8333 5.2487 12.5721 5.2487 12.25C5.2487 11.9278 4.98753 11.6666 4.66536 11.6666C4.3432 11.6666 4.08203 11.9278 4.08203 12.25C4.08203 12.5721 4.3432 12.8333 4.66536 12.8333Z" stroke="#0A0A0A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M11.0833 12.8333C11.4055 12.8333 11.6667 12.5721 11.6667 12.25C11.6667 11.9278 11.4055 11.6666 11.0833 11.6666C10.7612 11.6666 10.5 11.9278 10.5 12.25C10.5 12.5721 10.7612 12.8333 11.0833 12.8333Z" stroke="#0A0A0A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1.19531 1.1958H2.36198L3.91365 8.4408C3.97057 8.70614 4.1182 8.94333 4.33114 9.11155C4.54408 9.27977 4.80901 9.3685 5.08031 9.36247H10.7853C11.0508 9.36204 11.3083 9.27105 11.5151 9.10454C11.7219 8.93802 11.8657 8.70594 11.9228 8.44663L12.8853 4.11247H2.98615" stroke="#0A0A0A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                  <defs>
                    <clipPath id="cart-clip"><rect width="14" height="14" fill="white" /></clipPath>
                  </defs>
                </svg>
                Đơn hàng của tôi
              </Link>
              <Link href="/support" className={styles.actionBtn}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.75 8.16667H3.5C3.80942 8.16667 4.10617 8.28958 4.32496 8.50838C4.54375 8.72717 4.66667 9.02391 4.66667 9.33333V11.0833C4.66667 11.3928 4.54375 11.6895 4.32496 11.9083C4.10617 12.1271 3.80942 12.25 3.5 12.25H2.91667C2.60725 12.25 2.3105 12.1271 2.09171 11.9083C1.87292 11.6895 1.75 11.3928 1.75 11.0833V7C1.75 5.60761 2.30312 4.27226 3.28769 3.28769C4.27226 2.30312 5.60761 1.75 7 1.75C8.39239 1.75 9.72774 2.30312 10.7123 3.28769C11.6969 4.27226 12.25 5.60761 12.25 7V11.0833C12.25 11.3928 12.1271 11.6895 11.9083 11.9083C11.6895 12.1271 11.3928 12.25 11.0833 12.25H10.5C10.1906 12.25 9.89383 12.1271 9.67504 11.9083C9.45625 11.6895 9.33333 11.3928 9.33333 11.0833V9.33333C9.33333 9.02391 9.45625 8.72717 9.67504 8.50838C9.89383 8.28958 10.1906 8.16667 10.5 8.16667H12.25" stroke="#0A0A0A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Yêu cầu hỗ trợ
              </Link>
            </div>
          </header>

          {/* Layout grid */}
          <div className={styles.layoutGrid}>
            {/* Sidebar */}
            <aside className={styles.sidebar}>
              {/* Profile card */}
              <div className={styles.profileCard}>
                <div className={styles.avatarWrapper}>
                  <div className={styles.avatarFrame}>
                    <Image
                      src="https://api.builder.io/api/v1/image/assets/TEMP/0f8d185f531a253362a140032c5554ca55638ae6?width=256"
                      alt="Avatar"
                      width={128}
                      height={128}
                      className={styles.avatarImg}
                    />
                  </div>
                  <button type="button" className={styles.avatarEditBtn} aria-label="Chỉnh sửa ảnh">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <g clipPath="url(#edit-clip)">
                        <path d="M6.49997 10.4999H10.5M10.587 3.40595C10.7179 3.27508 10.8217 3.11972 10.8926 2.94873C10.9634 2.77774 10.9999 2.59446 10.9999 2.40937C10.9999 2.22428 10.9635 2.041 10.8927 1.86999C10.8219 1.69898 10.7181 1.54359 10.5872 1.4127C10.4564 1.2818 10.301 1.17796 10.13 1.10711C9.95901 1.03626 9.77573 0.999779 9.59064 0.999756C9.40555 0.999733 9.22227 1.03617 9.05126 1.10698C8.88025 1.17779 8.72486 1.28158 8.59397 1.41245L1.92097 8.08695C1.80488 8.2027 1.71902 8.34521 1.67097 8.50195L1.01047 10.6779C0.997545 10.7212 0.996569 10.7671 1.00764 10.8109C1.01872 10.8546 1.04143 10.8946 1.07337 10.9264C1.1053 10.9583 1.14528 10.981 1.18905 10.992C1.23282 11.003 1.27875 11.0019 1.32197 10.9889L3.49847 10.3289C3.65505 10.2813 3.79755 10.196 3.91347 10.0804L10.587 3.40595Z" stroke="white" strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                      <defs>
                        <clipPath id="edit-clip"><rect width="12" height="12" fill="white" /></clipPath>
                      </defs>
                    </svg>
                  </button>
                </div>
                <h2 className={styles.profileName}>{user?.name || "Nguyễn Bình Minh"}</h2>
                <p className={styles.profileTier}>Thành viên Platinum</p>
                <div className={styles.statsRow}>
                  <div className={styles.statBox}>
                    <span className={styles.statLabel}>Thiết bị</span>
                    <span className={styles.statValue}>04</span>
                  </div>
                  <div className={styles.statBox}>
                    <span className={styles.statLabel}>Điểm thưởng</span>
                    <span className={styles.statValue}>1.2k</span>
                  </div>
                </div>
              </div>

              {/* Navigation menu */}
              <nav className={styles.sidebarNav}>
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`${styles.navItem} ${activeSection === item.id ? styles.navItemActive : ""}`}
                  >
                    <span className={styles.navItemContent}>
                      <span className={styles.navIcon}>{item.icon}</span>
                      <span className={styles.navLabel}>{item.label}</span>
                    </span>
                    <ChevronRight />
                  </button>
                ))}
              </nav>

              {/* Logout */}
              <div className={styles.logoutWrapper}>
                <button type="button" className={styles.logoutBtn} onClick={logout}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5.25L15.75 9L12 12.75M15.75 9H6.75M6.75 15.75H3.75C3.35218 15.75 2.97064 15.592 2.68934 15.3107C2.40804 15.0294 2.25 14.6478 2.25 14.25V3.75C2.25 3.35218 2.40804 2.97064 2.68934 2.68934C2.97064 2.40804 3.35218 2.25 3.75 2.25H6.75" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  ĐĂNG XUẤT
                </button>
              </div>
            </aside>

            {/* Main content */}
            <div className={styles.mainContent}>
              {/* Personal info card */}
              <section className={styles.card} aria-labelledby="personal-info-title">
                <div className={styles.cardHeader}>
                  <h3 id="personal-info-title" className={styles.cardTitle}>Thông tin cá nhân</h3>
                  <button type="button" className={styles.editLink}>Chỉnh sửa</button>
                </div>
                <div className={styles.infoGrid}>
                  <div className={styles.infoField}>
                    <span className={styles.fieldLabel}>Họ và tên</span>
                    <span className={styles.fieldValue}>{user?.name || "Nguyễn Bình Minh"}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.fieldLabel}>Email</span>
                    <span className={styles.fieldValue}>{user?.email || "minh.nguyen@robopremium.vn"}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.fieldLabel}>Số điện thoại</span>
                    <span className={styles.fieldValue}>{user?.phone || "+84 90 123 4567"}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.fieldLabel}>Ngày sinh</span>
                    <span className={styles.fieldValue}>{user?.dob || "12/05/1990"}</span>
                  </div>
                </div>
              </section>

              {/* Addresses card */}
              <section className={styles.card} aria-labelledby="addresses-title">
                <div className={styles.cardHeader}>
                  <button type="button" className={styles.addAddressBtn}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3.75 9H14.25M9 3.75V14.25" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Thêm địa chỉ
                  </button>
                  <h3 id="addresses-title" className={styles.cardTitle}>Địa chỉ đã lưu</h3>
                </div>
                <div className={styles.addressList}>
                  {addresses.map((addr) => (
                    <div key={addr.id} className={styles.addressCard}>
                      <div className={styles.addressIcon}>
                        {addr.type === "home" ? (
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12.5 17.5V10.8333C12.5 10.6123 12.4122 10.4004 12.2559 10.2441C12.0996 10.0878 11.8877 10 11.6667 10H8.33333C8.11232 10 7.90036 10.0878 7.74408 10.2441C7.5878 10.4004 7.5 10.6123 7.5 10.8333V17.5" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2.5 8.33333C2.49994 8.09088 2.55278 7.85135 2.65482 7.63142C2.75687 7.4115 2.90566 7.21649 3.09083 7.05999L8.92417 2.05999C9.22499 1.80575 9.60613 1.66626 10 1.66626C10.3939 1.66626 10.775 1.80575 11.0758 2.05999L16.9092 7.05999C17.0943 7.21649 17.2431 7.4115 17.3452 7.63142C17.4472 7.85135 17.5001 8.09088 17.5 8.33333V15.8333C17.5 16.2754 17.3244 16.6993 17.0118 17.0118C16.6993 17.3244 16.2754 17.5 15.8333 17.5H4.16667C3.72464 17.5 3.30072 17.3244 2.98816 17.0118C2.67559 16.6993 2.5 16.2754 2.5 15.8333V8.33333Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.3346 16.6667V3.33341C13.3346 2.89139 13.159 2.46746 12.8465 2.1549C12.5339 1.84234 12.11 1.66675 11.668 1.66675H8.33464C7.89261 1.66675 7.46869 1.84234 7.15612 2.1549C6.84356 2.46746 6.66797 2.89139 6.66797 3.33341V16.6667" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M16.668 5H3.33464C2.41416 5 1.66797 5.74619 1.66797 6.66667V15C1.66797 15.9205 2.41416 16.6667 3.33464 16.6667H16.668C17.5884 16.6667 18.3346 15.9205 18.3346 15V6.66667C18.3346 5.74619 17.5884 5 16.668 5Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                      <div className={styles.addressInfo}>
                        <div className={styles.addressLabelRow}>
                          <span className={styles.addressLabel}>{addr.label}</span>
                          {addr.isDefault && <span className={styles.defaultBadge}>Mặc định</span>}
                        </div>
                        <p className={styles.addressText}>{addr.address}</p>
                      </div>
                      <button type="button" className={styles.addressMenuBtn} aria-label="Tùy chọn địa chỉ">
                        <DotsIcon />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Bottom row: Security + Notifications */}
              <div className={styles.bottomRow}>
                {/* Security card */}
                <section className={styles.card} aria-labelledby="security-title">
                  <h3 id="security-title" className={styles.cardTitle}>Bảo mật</h3>
                  <div className={styles.securityList}>
                    <div className={styles.twoFactorRow}>
                      <div className={styles.twoFactorText}>
                        <span className={styles.securityItemLabel}>Xác thực 2 yếu tố</span>
                        <span className={styles.securityItemDesc}>Tăng cường bảo mật tài khoản</span>
                      </div>
                      <Toggle checked={twoFactor} onChange={setTwoFactor} />
                    </div>
                    <div className={styles.securityAction}>
                      <ChevronRight />
                      <span className={styles.securityActionLabel}>Đổi mật khẩu</span>
                    </div>
                    <div className={styles.securityAction}>
                      <ChevronRight />
                      <span className={styles.securityActionLabel}>Quản lý thiết bị đã đăng nhập</span>
                    </div>
                  </div>
                </section>

                {/* Notifications card */}
                <section className={styles.card} aria-labelledby="notifications-title">
                  <h3 id="notifications-title" className={styles.cardTitle}>Thông báo</h3>
                  <div className={styles.notifList}>
                    <div className={styles.notifRow}>
                      <span className={styles.notifLabel}>Khuyến mãi &amp; Ưu đãi</span>
                      <Toggle checked={notifPromo} onChange={setNotifPromo} />
                    </div>
                    <div className={styles.notifRow}>
                      <span className={styles.notifLabel}>Trạng thái đơn hàng</span>
                      <Toggle checked={notifOrder} onChange={setNotifOrder} />
                    </div>
                    <div className={styles.notifRow}>
                      <span className={styles.notifLabel}>Cập nhật thiết bị</span>
                      <Toggle checked={notifDevice} onChange={setNotifDevice} />
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </>
  );
}
