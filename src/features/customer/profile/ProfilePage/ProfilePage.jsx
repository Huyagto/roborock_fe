"use client";

import { useState } from "react";
import { Check, LoaderCircle, MapPin, Pencil, Plus, RotateCw, Star, Trash2, UserRound } from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import { useProfiles } from "../hooks/useProfiles";
import styles from "./ProfilePage.module.css";

const EMPTY_FORM = { phone: "", address: "", isDefault: false };

function displayName(user) {
  return user?.fullName || user?.name || "Khách hàng Roborock";
}

function ProfileForm({ initialValue = EMPTY_FORM, submitting, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    phone: initialValue.phone || "",
    address: initialValue.address || "",
    isDefault: Boolean(initialValue.isDefault),
  });
  const [validation, setValidation] = useState("");

  function change(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setValidation("");
  }

  async function submit(event) {
    event.preventDefault();
    const address = form.address.trim();
    const phone = form.phone.trim();
    if (!address) return setValidation("Vui lòng nhập địa chỉ.");
    if (address.length > 255) return setValidation("Địa chỉ không được quá 255 ký tự.");
    if (phone.length > 20) return setValidation("Số điện thoại không được quá 20 ký tự.");
    await onSubmit({ phone: phone || undefined, address, isDefault: form.isDefault });
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`phone-${initialValue.id || "new"}`}>Số điện thoại <span>(không bắt buộc)</span></label>
        <input id={`phone-${initialValue.id || "new"}`} name="phone" value={form.phone} onChange={change} maxLength={20} placeholder="Ví dụ: 090 123 4567" disabled={submitting} />
        <small>{form.phone.length}/20</small>
      </div>
      <div className={`${styles.field} ${styles.fullField}`}>
        <label htmlFor={`address-${initialValue.id || "new"}`}>Địa chỉ <b>*</b></label>
        <textarea id={`address-${initialValue.id || "new"}`} name="address" value={form.address} onChange={change} maxLength={255} rows={3} placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" disabled={submitting} />
        <small>{form.address.length}/255</small>
      </div>
      <label className={`${styles.checkbox} ${styles.fullField}`}>
        <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={change} disabled={submitting} />
        <span>Đặt làm địa chỉ mặc định</span>
      </label>
      {validation && <p className={`${styles.formError} ${styles.fullField}`} role="alert">{validation}</p>}
      <div className={`${styles.formActions} ${styles.fullField}`}>
        {onCancel && <button type="button" className={styles.secondaryButton} onClick={onCancel} disabled={submitting}>Hủy</button>}
        <button type="submit" className={styles.primaryButton} disabled={submitting}>
          {submitting && <LoaderCircle size={16} className={styles.spinner} />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { profiles, loading, error, pendingAction, refresh, create, update, remove, setDefault } = useProfiles();
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);

  async function createNew(data) {
    const success = await create(data);
    if (success) setShowCreate(false);
  }

  async function saveEdit(id, data) {
    const success = await update(id, data);
    if (success) setEditingId(null);
  }

  async function confirmDelete(profile) {
    if (window.confirm(`Bạn có chắc muốn xóa địa chỉ “${profile.address || "này"}”?`)) await remove(profile.id);
  }

  return (
    <>
      <CustomerNavbar />
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.hero}>
            <div><span className={styles.eyebrow}>Tài khoản của tôi</span><h1>Hồ sơ khách hàng</h1><p>Quản lý thông tin tài khoản và các địa chỉ nhận hàng của bạn.</p></div>
            <div className={styles.heroIcon}><UserRound size={30} /></div>
          </header>

          <section className={styles.accountCard} aria-labelledby="account-title">
            <div className={styles.avatar}>{displayName(user).charAt(0).toUpperCase()}</div>
            <div className={styles.accountCopy}>
              <span className={styles.sectionLabel}>Thông tin tài khoản</span>
              <h2 id="account-title">{authLoading ? "Đang tải..." : displayName(user)}</h2>
              <p>{user?.email || "Chưa có thông tin email"}</p>
            </div>
            <span className={styles.accountStatus}><Check size={14} /> Tài khoản đang hoạt động</span>
          </section>

          <section className={styles.addressSection} aria-labelledby="address-title">
            <div className={styles.sectionHeader}>
              <div><span className={styles.sectionLabel}>Sổ địa chỉ</span><h2 id="address-title">Profile / địa chỉ đã lưu</h2><p>{profiles.length ? `${profiles.length} địa chỉ trong tài khoản` : "Thêm địa chỉ để thanh toán nhanh hơn"}</p></div>
              <button className={styles.primaryButton} type="button" onClick={() => { setShowCreate(true); setEditingId(null); }} disabled={showCreate}><Plus size={17} /> Thêm profile</button>
            </div>

            {error && <div className={styles.errorState} role="alert"><span>{error}</span><button type="button" onClick={() => refresh()}><RotateCw size={15} /> Thử lại</button></div>}

            {showCreate && <div className={styles.formCard}><div className={styles.formHeading}><h3>Thêm profile mới</h3><p>Thông tin này sẽ được dùng làm địa chỉ giao hàng.</p></div><ProfileForm submitting={pendingAction === "create"} submitLabel="Lưu profile" onSubmit={createNew} onCancel={() => setShowCreate(false)} /></div>}

            {loading ? (
              <div className={styles.loadingState} aria-live="polite"><LoaderCircle className={styles.spinner} /><p>Đang tải danh sách địa chỉ...</p></div>
            ) : profiles.length === 0 ? (
              <div className={styles.emptyState}><span><MapPin size={28} /></span><h3>Chưa có profile nào</h3><p>Hãy thêm địa chỉ đầu tiên. Backend sẽ tự đặt địa chỉ này làm mặc định.</p><button className={styles.secondaryButton} type="button" onClick={() => setShowCreate(true)}><Plus size={16} /> Thêm địa chỉ đầu tiên</button></div>
            ) : (
              <div className={styles.profileList}>
                {profiles.map((profile) => (
                  <article key={profile.id} className={`${styles.profileCard} ${profile.isDefault ? styles.defaultCard : ""}`}>
                    {editingId === profile.id ? (
                      <><div className={styles.formHeading}><h3>Chỉnh sửa profile</h3><p>Cập nhật số điện thoại hoặc địa chỉ giao hàng.</p></div><ProfileForm initialValue={profile} submitting={pendingAction === `update-${profile.id}`} submitLabel="Lưu thay đổi" onSubmit={(data) => saveEdit(profile.id, data)} onCancel={() => setEditingId(null)} /></>
                    ) : (
                      <>
                        <div className={styles.pin}><MapPin size={21} /></div>
                        <div className={styles.profileInfo}>
                          <div className={styles.profileMeta}><h3>Địa chỉ #{profile.id}</h3>{profile.isDefault && <span className={styles.defaultBadge}><Star size={12} fill="currentColor" /> Mặc định</span>}</div>
                          <p className={styles.address}>{profile.address || "Chưa cập nhật địa chỉ"}</p>
                          <p className={styles.phone}>{profile.phone ? `Số điện thoại: ${profile.phone}` : "Chưa thêm số điện thoại"}</p>
                        </div>
                        <div className={styles.cardActions}>
                          {!profile.isDefault && <button type="button" onClick={() => setDefault(profile.id)} disabled={Boolean(pendingAction)}>{pendingAction === `default-${profile.id}` ? <LoaderCircle size={15} className={styles.spinner} /> : <Star size={15} />} Đặt mặc định</button>}
                          <button type="button" onClick={() => { setEditingId(profile.id); setShowCreate(false); }} disabled={Boolean(pendingAction)}><Pencil size={15} /> Sửa</button>
                          <button type="button" className={styles.deleteButton} onClick={() => confirmDelete(profile)} disabled={Boolean(pendingAction)}>{pendingAction === `delete-${profile.id}` ? <LoaderCircle size={15} className={styles.spinner} /> : <Trash2 size={15} />} Xóa</button>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <CustomerFooter />
    </>
  );
}
