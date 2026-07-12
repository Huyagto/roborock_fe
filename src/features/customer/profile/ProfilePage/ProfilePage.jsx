"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Home,
  LoaderCircle,
  LogOut,
  MapPin,
  Plus,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";

import { useAuth } from "@/features/auth/components/AuthContext";
import { useProfiles } from "../hooks/useProfiles";
import AddressCardMenu from "../components/AddressCardMenu";
import ToggleSwitch from "../components/ToggleSwitch";
import ProfileForm from "../components/ProfileForm";
import styles from "./ProfilePage.module.css";

const NAV_ITEMS = [
  { key: "personal", label: "Thông tin cá nhân", icon: User },
  { key: "address", label: "Địa chỉ đã lưu", icon: MapPin },
  { key: "security", label: "Bảo mật", icon: ShieldCheck },
  { key: "notifications", label: "Cài đặt thông báo", icon: Bell },
];

function displayName(user) {
  return user?.fullName || user?.name || "Khách hàng Roborock";
}

export default function ProfilePage({ redirectTo = "" }) {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { profiles, loading, error, pendingAction, refresh, create, update, remove, setDefault } = useProfiles();
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeNav, setActiveNav] = useState("personal");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [notifications, setNotifications] = useState({ promotions: true, orderStatus: true, deviceUpdates: false });
  const redirectTarget = redirectTo;

  function goToSection(key) {
    setActiveNav(key);
  }

  function returnToCheckoutIfNeeded() {
    if (!redirectTarget.startsWith("/")) return;
    router.push(redirectTarget);
  }

  async function createNew(data) {
    const success = await create(data);
    if (success) {
      setShowCreate(false);
      returnToCheckoutIfNeeded();
    }
  }

  async function saveEdit(id, data) {
    const success = await update(id, data);
    if (success) {
      setEditingId(null);
      returnToCheckoutIfNeeded();
    }
  }

  async function confirmDelete(profile) {
    if (window.confirm(`Bạn có chắc muốn xóa địa chỉ “${profile.address || "này"}”?`)) await remove(profile.id);
  }

  const name = displayName(user);

  return (
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.pageHeader}>
            <div>
              <h1>Hồ sơ khách hàng</h1>
              <p>Quản lý thông tin cá nhân và thiết lập tài khoản Precision Robotics của bạn.</p>
            </div>
            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.outlineButton}
                onClick={() => router.push("/orders")}
              >
                <ShoppingBag size={14} /> Đơn hàng của tôi
              </button>
              <button
                type="button"
                className={styles.outlineButton}
                onClick={() => router.push("/support")}
              >
                <Bell size={14} /> Yêu cầu hỗ trợ
              </button>
            </div>
          </header>

          <div className={styles.grid}>
            <aside className={styles.sidebar}>
              <nav className={styles.sideNav} aria-label="Điều hướng hồ sơ">
                {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    className={`${styles.sideNavItem} ${activeNav === key ? styles.sideNavItemActive : ""}`}
                    onClick={() => goToSection(key)}
                  >
                    <span className={styles.sideNavLabel}>
                      <Icon size={18} />
                      {label}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </nav>

              <button type="button" className={styles.logoutButton} onClick={logout}>
                <LogOut size={18} /> ĐĂNG XUẤT
              </button>
            </aside>

            <div className={styles.mainContent}>
              <section
                className={styles.card}
                aria-labelledby="personal-title"
                hidden={activeNav !== "personal"}
              >
                <div className={styles.cardHeader}>
                  <h2 id="personal-title">Thông tin cá nhân</h2>
                  <button
                    type="button"
                    className={styles.editLink}
                    onClick={() => goToSection("address")}
                  >
                    Chỉnh sửa
                  </button>
                </div>
                <div className={styles.infoGrid}>
                  <div className={styles.infoField}>
                    <span className={styles.infoLabel}>Họ và tên</span>
                    <span className={styles.infoValue}>{authLoading ? "Đang tải..." : name}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.infoLabel}>Email</span>
                    <span className={styles.infoValue}>{user?.email || "Chưa cập nhật"}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.infoLabel}>Số điện thoại</span>
                    <span className={styles.infoValue}>{user?.phone || "Chưa cập nhật"}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.infoLabel}>Ngày sinh</span>
                    <span className={styles.infoValue}>{user?.dateOfBirth || "Chưa cập nhật"}</span>
                  </div>
                </div>
              </section>

              <section
                className={styles.card}
                aria-labelledby="address-title"
                hidden={activeNav !== "address"}
              >
                <div className={styles.cardHeader}>
                  <button className={styles.primaryButton} type="button" onClick={() => { setShowCreate(true); setEditingId(null); }} disabled={showCreate}>
                    <Plus size={16} /> Thêm địa chỉ
                  </button>
                  <h2 id="address-title">Địa chỉ đã lưu</h2>
                </div>

                {error && <div className={styles.errorState} role="alert"><span>{error}</span><button type="button" onClick={() => refresh()}><RotateCw size={15} /> Thử lại</button></div>}

                {showCreate && (
                  <div className={styles.formCard}>
                    <div className={styles.formHeading}><h3>Thêm địa chỉ mới</h3><p>Thông tin này sẽ được dùng làm địa chỉ giao hàng.</p></div>
                    <ProfileForm submitting={pendingAction === "create"} submitLabel="Lưu địa chỉ" onSubmit={createNew} onCancel={() => setShowCreate(false)} />
                  </div>
                )}

                {loading ? (
                  <div className={styles.loadingState} aria-live="polite"><LoaderCircle className={styles.spinner} /><p>Đang tải danh sách địa chỉ...</p></div>
                ) : profiles.length === 0 ? (
                  <div className={styles.emptyState}><span><MapPin size={28} /></span><h3>Chưa có địa chỉ nào</h3><p>Hãy thêm địa chỉ đầu tiên. Hệ thống sẽ tự đặt địa chỉ này làm mặc định.</p><button className={styles.secondaryButton} type="button" onClick={() => setShowCreate(true)}><Plus size={16} /> Thêm địa chỉ đầu tiên</button></div>
                ) : (
                  <div className={styles.addressList}>
                    {profiles.map((profile) => (
                      <article key={profile.id} className={styles.addressCard}>
                        {editingId === profile.id ? (
                          <div className={styles.editingAddress}>
                            <div className={styles.formHeading}><h3>Chỉnh sửa địa chỉ</h3><p>Cập nhật số điện thoại hoặc địa chỉ giao hàng.</p></div>
                            <ProfileForm initialValue={profile} submitting={pendingAction === `update-${profile.id}`} submitLabel="Lưu thay đổi" onSubmit={(data) => saveEdit(profile.id, data)} onCancel={() => setEditingId(null)} />
                          </div>
                        ) : (
                          <>
                            <div className={styles.addressIcon}><Home size={20} /></div>
                            <div className={styles.addressInfo}>
                              <div className={styles.addressMeta}>
                                <span className={styles.addressName}>Địa chỉ #{profile.id}</span>
                                {profile.isDefault && <span className={styles.defaultBadge}>Mặc định</span>}
                              </div>
                              <p className={styles.addressText}>{profile.address || "Chưa cập nhật địa chỉ"}</p>
                            </div>
                            <AddressCardMenu
                              profile={profile}
                              pendingAction={pendingAction}
                              onEdit={(id) => { setEditingId(id); setShowCreate(false); }}
                              onSetDefault={setDefault}
                              onDelete={confirmDelete}
                            />
                          </>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <div
                className={`${styles.splitGrid} ${
                  activeNav === "security" || activeNav === "notifications" ? styles.splitGridSingle : ""
                }`}
                hidden={activeNav !== "security" && activeNav !== "notifications"}
              >
                <section
                  className={styles.card}
                  aria-labelledby="security-title"
                  hidden={activeNav !== "security"}
                >
                  <h2 id="security-title">Bảo mật</h2>
                  <div className={styles.settingsList}>
                    <div className={styles.settingsRow}>
                      <div>
                        <p className={styles.settingsTitle}>Xác thực 2 yếu tố</p>
                        <p className={styles.settingsSubtitle}>Tăng cường bảo mật tài khoản</p>
                      </div>
                      <ToggleSwitch checked={twoFactorEnabled} onChange={setTwoFactorEnabled} label="Xác thực 2 yếu tố" />
                    </div>
                    <button type="button" className={styles.settingsLink}>
                      Đổi mật khẩu <ChevronRight size={16} />
                    </button>
                    <button type="button" className={styles.settingsLink}>
                      Quản lý thiết bị đã đăng nhập <ChevronRight size={16} />
                    </button>
                  </div>
                </section>

                <section
                  className={styles.card}
                  aria-labelledby="notifications-title"
                  hidden={activeNav !== "notifications"}
                >
                  <h2 id="notifications-title">Thông báo</h2>
                  <div className={styles.settingsList}>
                    <div className={styles.settingsRow}>
                      <p className={styles.settingsTitle}>Khuyến mãi & Ưu đãi</p>
                      <ToggleSwitch
                        checked={notifications.promotions}
                        onChange={(value) => setNotifications((current) => ({ ...current, promotions: value }))}
                        label="Khuyến mãi & Ưu đãi"
                      />
                    </div>
                    <div className={styles.settingsRow}>
                      <p className={styles.settingsTitle}>Trạng thái đơn hàng</p>
                      <ToggleSwitch
                        checked={notifications.orderStatus}
                        onChange={(value) => setNotifications((current) => ({ ...current, orderStatus: value }))}
                        label="Trạng thái đơn hàng"
                      />
                    </div>
                    <div className={styles.settingsRow}>
                      <p className={styles.settingsTitle}>Cập nhật thiết bị</p>
                      <ToggleSwitch
                        checked={notifications.deviceUpdates}
                        onChange={(value) => setNotifications((current) => ({ ...current, deviceUpdates: value }))}
                        label="Cập nhật thiết bị"
                      />
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
  );
}
