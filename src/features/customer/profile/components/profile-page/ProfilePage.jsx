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

import { useAuth } from "@/features/auth/ui/AuthContext";
import { apiRequest } from "@/shared/api/client";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { useProfiles } from "../../logic/hooks/useProfiles";
import AddressCardMenu from "../../ui/AddressCardMenu";
// import ToggleSwitch from "../../ui/ToggleSwitch";
import ProfileForm from "../../ui/ProfileForm";
import styles from "../../styles/profile-page/ProfilePage.module.css";

const NAV_ITEMS = [
  { key: "personal", label: "Thông tin cá nhân", icon: User },
  { key: "address", label: "Địa chỉ đã lưu", icon: MapPin },
  { key: "security", label: "Bảo mật", icon: ShieldCheck },
];

function displayName(user) {
  return user?.fullName || user?.name || "Khách hàng Roborock";
}

export default function ProfilePage({ redirectTo = "" }) {
  const router = useRouter();
  const { user, loading: authLoading, logout, refreshUser } = useAuth();
  const { profiles, loading, error, pendingAction, refresh, create, update, remove, setDefault } = useProfiles();
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeNav, setActiveNav] = useState("personal");
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "", otpCode: "" });
  const [passwordOtpRequested, setPasswordOtpRequested] = useState(false);
  const [passwordPending, setPasswordPending] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [phoneForm, setPhoneForm] = useState({ phone: null, otpCode: "" });
  const [phoneOtpRequested, setPhoneOtpRequested] = useState(false);
  const [phonePending, setPhonePending] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState("");
  // const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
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

  function updatePasswordField(field, value) {
    setPasswordForm((current) => ({ ...current, [field]: value }));
    setPasswordMessage("");
  }

  async function submitPasswordChange(event) {
    event.preventDefault();
    setPasswordMessage("");
    if (passwordForm.newPassword.length < 6 || passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage("Mật khẩu mới phải có ít nhất 6 ký tự và nhập lại chính xác.");
      return;
    }
    setPasswordPending(true);
    try {
      if (!passwordOtpRequested) {
        const result = await apiRequest(API_ENDPOINTS.auth.requestChangePasswordOtp, { method: "POST" });
        setPasswordOtpRequested(true);
        if (result?.developmentCode) updatePasswordField("otpCode", result.developmentCode);
        setPasswordMessage("Mã OTP đã được gửi tới số điện thoại mặc định.");
        return;
      }
      await apiRequest(API_ENDPOINTS.auth.changePassword, { method: "PATCH", body: {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
        otpCode: passwordForm.otpCode,
      } });
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "", otpCode: "" });
      setPasswordOtpRequested(false);
      setPasswordMessage("Đổi mật khẩu thành công. Các phiên đăng nhập cũ đã được thu hồi.");
    } catch (passwordError) {
      setPasswordMessage(passwordError?.message || "Không thể đổi mật khẩu.");
    } finally {
      setPasswordPending(false);
    }
  }

  async function submitPhone(event) {
    event.preventDefault();
    setPhoneMessage("");
    const phone = (phoneForm.phone ?? user?.phone ?? "").replace(/\D/g, "");
    if (!/^0\d{9}$/.test(phone)) return setPhoneMessage("Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.");
    setPhonePending(true);
    try {
      if (!phoneOtpRequested) {
        const result = await apiRequest(API_ENDPOINTS.auth.requestPhoneOtp, { method: "POST", body: { phone } });
        setPhoneOtpRequested(true);
        if (result?.developmentCode) setPhoneForm((current) => ({ ...current, otpCode: result.developmentCode }));
        setPhoneMessage("Mã OTP đã được gửi tới số điện thoại mới.");
      } else {
        await apiRequest(API_ENDPOINTS.auth.confirmPhone, { method: "PATCH", body: { phone, otpCode: phoneForm.otpCode } });
        await refreshUser();
        setPhoneOtpRequested(false);
        setPhoneForm((current) => ({ ...current, otpCode: "" }));
        setPhoneMessage("Số điện thoại xác thực đã được cập nhật.");
      }
    } catch (phoneError) {
      setPhoneMessage(phoneError?.message || "Không thể cập nhật số điện thoại.");
    } finally {
      setPhonePending(false);
    }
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
                <Bell size={14} /> Yêu cầu hỗ trợ của tôi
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
                className={`${styles.splitGrid} ${styles.splitGridSingle}`}
                hidden={activeNav !== "security"}
              >
                <section
                  className={styles.card}
                  aria-labelledby="security-title"
                  hidden={activeNav !== "security"}
                >
                  <h2 id="security-title">Bảo mật</h2>
                  <form className={styles.form} onSubmit={submitPhone}>
                    <div className={styles.field}><label htmlFor="account-phone">Số điện thoại xác thực</label><input id="account-phone" type="tel" inputMode="numeric" autoComplete="tel" maxLength={10} value={phoneForm.phone ?? user?.phone ?? ""} onChange={(event) => { setPhoneForm((current) => ({ ...current, phone: event.target.value.replace(/\D/g, "").slice(0, 10) })); setPhoneOtpRequested(false); setPhoneMessage(""); }} required /></div>
                    {phoneOtpRequested ? <div className={styles.field}><label htmlFor="account-phone-otp">Mã OTP</label><input id="account-phone-otp" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={phoneForm.otpCode} onChange={(event) => setPhoneForm((current) => ({ ...current, otpCode: event.target.value.replace(/\D/g, "").slice(0, 6) }))} required /></div> : null}
                    {phoneMessage ? <p className={`${styles.formError} ${styles.fullField}`} role="status">{phoneMessage}</p> : null}
                    <div className={`${styles.formActions} ${styles.fullField}`}><button type="submit" className={styles.primaryButton} disabled={phonePending}>{phonePending ? "Đang xử lý..." : phoneOtpRequested ? "Xác minh số điện thoại" : "Gửi OTP xác thực"}</button></div>
                  </form>
                  <form className={styles.form} onSubmit={submitPasswordChange}>
                    <div className={styles.field}><label htmlFor="old-password">Mật khẩu hiện tại</label><input id="old-password" type="password" autoComplete="current-password" value={passwordForm.oldPassword} onChange={(event) => updatePasswordField("oldPassword", event.target.value)} required /></div>
                    <div className={styles.field}><label htmlFor="new-password">Mật khẩu mới</label><input id="new-password" type="password" autoComplete="new-password" value={passwordForm.newPassword} onChange={(event) => updatePasswordField("newPassword", event.target.value)} minLength={6} required /></div>
                    <div className={styles.field}><label htmlFor="confirm-password">Nhập lại mật khẩu mới</label><input id="confirm-password" type="password" autoComplete="new-password" value={passwordForm.confirmPassword} onChange={(event) => updatePasswordField("confirmPassword", event.target.value)} minLength={6} required /></div>
                    {passwordOtpRequested ? <div className={styles.field}><label htmlFor="password-otp">Mã OTP</label><input id="password-otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={passwordForm.otpCode} onChange={(event) => updatePasswordField("otpCode", event.target.value.replace(/\D/g, "").slice(0, 6))} required /></div> : null}
                    {passwordMessage ? <p className={`${styles.formError} ${styles.fullField}`} role="status">{passwordMessage}</p> : null}
                    <div className={`${styles.formActions} ${styles.fullField}`}><button type="submit" className={styles.primaryButton} disabled={passwordPending}>{passwordPending ? "Đang xử lý..." : passwordOtpRequested ? "Xác minh và đổi mật khẩu" : "Gửi OTP đổi mật khẩu"}</button></div>
                  </form>
                </section>

              </div>
            </div>
          </div>
        </div>
      </main>
  );
}
