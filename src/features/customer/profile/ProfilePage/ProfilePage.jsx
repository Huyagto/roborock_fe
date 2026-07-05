"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Home,
  LoaderCircle,
  LogOut,
  MapPin,
  MoreVertical,
  Pencil,
  Plus,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Trash2,
  User,
} from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import { useProfiles } from "../hooks/useProfiles";
import { customerApi } from "@/features/customer/api/customerApi";
import styles from "./ProfilePage.module.css";

const EMPTY_FORM = { phone: "", address: "", isDefault: false };
let googlePlacesPromise;

const NAV_ITEMS = [
  { key: "personal", label: "Thông tin cá nhân", icon: User },
  { key: "address", label: "Địa chỉ đã lưu", icon: MapPin },
  { key: "security", label: "Bảo mật", icon: ShieldCheck },
  { key: "notifications", label: "Cài đặt thông báo", icon: Bell },
];

function loadGooglePlaces(apiKey) {
  if (!apiKey || typeof window === "undefined") return Promise.resolve(null);
  if (window.google?.maps?.places) return Promise.resolve(window.google);
  if (googlePlacesPromise) return googlePlacesPromise;

  googlePlacesPromise = new Promise((resolve) => {
    const existingScript = document.querySelector('script[data-profile-google-places="true"]');
    const finish = () => resolve(window.google?.maps?.places ? window.google : null);

    if (existingScript) {
      existingScript.addEventListener("load", finish, { once: true });
      existingScript.addEventListener("error", () => resolve(null), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&loading=async`;
    script.async = true;
    script.defer = true;
    script.dataset.profileGooglePlaces = "true";
    script.addEventListener("load", finish, { once: true });
    script.addEventListener("error", () => resolve(null), { once: true });
    document.head.appendChild(script);
  });

  return googlePlacesPromise;
}

function getStreetFromPlace(place) {
  const components = place.address_components || [];
  const streetNumber = components.find((item) => item.types.includes("street_number"))?.long_name || "";
  const route = components.find((item) => item.types.includes("route"))?.long_name || "";
  return [streetNumber, route].filter(Boolean).join(" ") || place.name || place.formatted_address || "";
}

function normalizeSearch(value) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

function SearchableSelect({ id, options, value, onChange, placeholder, disabled = false, loading = false }) {
  const rootRef = useRef(null);
  const optionRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const selectedOption = options.find((item) => String(item.code) === value);
  const normalizedQuery = normalizeSearch(query.trim());
  const filteredOptions = normalizedQuery
    ? options.filter((item) => normalizeSearch(item.name).includes(normalizedQuery))
    : options;

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (open) optionRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
  }, [highlightedIndex, open]);

  function openDropdown() {
    if (disabled || loading || open) return;
    setQuery("");
    setHighlightedIndex(Math.max(0, options.findIndex((item) => String(item.code) === value)));
    setOpen(true);
  }

  function selectOption(option) {
    onChange(String(option.code));
    setQuery(option.name);
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return openDropdown();
      if (!filteredOptions.length) return;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      setHighlightedIndex((current) => (current + direction + filteredOptions.length) % filteredOptions.length);
      return;
    }
    if (event.key === "Enter" && open && filteredOptions[highlightedIndex]) {
      event.preventDefault();
      selectOption(filteredOptions[highlightedIndex]);
    }
  }

  const listboxId = `${id}-listbox`;

  return (
    <div ref={rootRef} className={`${styles.combobox} ${open ? styles.comboboxOpen : ""}`}>
      <input
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && filteredOptions[highlightedIndex] ? `${id}-option-${filteredOptions[highlightedIndex].code}` : undefined}
        autoComplete="off"
        value={open ? query : selectedOption?.name || ""}
        onClick={openDropdown}
        onFocus={openDropdown}
        onChange={(event) => {
          setQuery(event.target.value);
          setHighlightedIndex(0);
          if (!open) setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={loading ? "Đang tải..." : placeholder}
        disabled={disabled || loading}
      />
      <ChevronDown size={17} className={styles.comboboxArrow} aria-hidden="true" />
      {open && <div id={listboxId} role="listbox" className={styles.comboboxMenu}>
        {filteredOptions.length ? filteredOptions.map((item, index) => (
          <button
            ref={(element) => { optionRefs.current[index] = element; }}
            id={`${id}-option-${item.code}`}
            key={item.code}
            type="button"
            role="option"
            aria-selected={String(item.code) === value}
            className={`${styles.comboboxOption} ${index === highlightedIndex ? styles.comboboxOptionHighlighted : ""}`}
            onMouseEnter={() => setHighlightedIndex(index)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => selectOption(item)}
          >
            <span>{item.name}</span>
            {String(item.code) === value && <Check size={15} aria-hidden="true" />}
          </button>
        )) : <p className={styles.comboboxEmpty}>Không tìm thấy kết quả</p>}
      </div>}
    </div>
  );
}

function splitAddress(address = "") {
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length < 3) return { street: address, wardName: "", districtName: "", provinceName: "" };
  if (parts.length === 3) return { street: parts[0], wardName: parts[1], districtName: "", provinceName: parts[2] };
  return { street: parts.slice(0, -3).join(", "), wardName: parts.at(-3), districtName: parts.at(-2), provinceName: parts.at(-1) };
}

function displayName(user) {
  return user?.fullName || user?.name || "Khách hàng Roborock";
}

function ProfileForm({ initialValue = EMPTY_FORM, submitting, submitLabel, onSubmit, onCancel }) {
  const initialAddress = useMemo(() => splitAddress(initialValue.address), [initialValue.address]);
  const streetInputRef = useRef(null);
  const [form, setForm] = useState({
    phone: initialValue.phone || "",
    street: initialAddress.street,
    isDefault: Boolean(initialValue.isDefault),
  });
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [provinceCode, setProvinceCode] = useState("");
  const [districtCode, setDistrictCode] = useState("");
  const [wardCode, setWardCode] = useState("");
  const [locationLoading, setLocationLoading] = useState({ provinces: true, districts: false, wards: false });
  const [locationError, setLocationError] = useState("");
  const [validation, setValidation] = useState("");
  const [addressVerified, setAddressVerified] = useState(false);
  const [placeId, setPlaceId] = useState("");

  useEffect(() => {
    let cancelled = false;
    customerApi.listGhnProvinces()
      .then((data) => {
        if (cancelled) return;
        const items = data.map((item) => ({ code: item.code ?? item.provinceId, name: item.name ?? item.provinceName }));
        setProvinces(items);
        const matched = items.find((item) => item.name === initialAddress.provinceName);
        if (matched) {
          setLocationLoading((current) => ({ ...current, districts: true }));
          setProvinceCode(String(matched.code));
        }
        setLocationError("");
      })
      .catch(() => { if (!cancelled) setLocationError("Không thể tải danh sách tỉnh/thành phố từ GHN. Vui lòng thử lại."); })
      .finally(() => { if (!cancelled) setLocationLoading((current) => ({ ...current, provinces: false })); });
    return () => { cancelled = true; };
  }, [initialAddress.provinceName]);

  useEffect(() => {
    if (!provinceCode) return;
    let cancelled = false;
    customerApi.listGhnDistricts(provinceCode)
      .then((data) => {
        if (cancelled) return;
        const items = data.map((item) => ({ code: item.code ?? item.districtId, name: item.name ?? item.districtName }));
        setDistricts(items);
        const matched = items.find((item) => item.name === initialAddress.districtName);
        if (matched) {
          setDistrictCode(String(matched.code));
          setLocationLoading((current) => ({ ...current, wards: true }));
        }
        setLocationError("");
      })
      .catch(() => { if (!cancelled) setLocationError("Không thể tải danh sách quận/huyện từ GHN. Vui lòng thử lại."); })
      .finally(() => { if (!cancelled) setLocationLoading((current) => ({ ...current, districts: false })); });
    return () => { cancelled = true; };
  }, [provinceCode, initialAddress.districtName]);

  useEffect(() => {
    if (!districtCode) return;
    let cancelled = false;
    customerApi.listGhnWards(districtCode)
      .then((data) => {
        if (cancelled) return;
        const items = data.map((item) => ({ code: item.code ?? item.wardCode, name: item.name ?? item.wardName }));
        setWards(items);
        const matched = items.find((item) => item.name === initialAddress.wardName);
        if (matched) setWardCode(String(matched.code));
        setLocationError("");
      })
      .catch(() => { if (!cancelled) setLocationError("Không thể tải danh sách phường/xã từ GHN. Vui lòng thử lại."); })
      .finally(() => { if (!cancelled) setLocationLoading((current) => ({ ...current, wards: false })); });
    return () => { cancelled = true; };
  }, [districtCode, initialAddress.wardName]);

  useEffect(() => {
    let cancelled = false;
    let placeListener;

    loadGooglePlaces(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY).then((google) => {
      if (cancelled || !google || !streetInputRef.current) return;
      const autocomplete = new google.maps.places.Autocomplete(streetInputRef.current, {
        componentRestrictions: { country: "vn" },
        fields: ["address_components", "formatted_address", "name", "place_id"],
        types: ["address"],
      });

      placeListener = autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();
        const selectedStreet = getStreetFromPlace(place).trim();
        if (!selectedStreet) return;
        setForm((current) => ({ ...current, street: selectedStreet }));
        setAddressVerified(true);
        setPlaceId(place.place_id || "");
        setValidation("");
      });
    });

    return () => {
      cancelled = true;
      if (placeListener && window.google?.maps?.event) window.google.maps.event.removeListener(placeListener);
    };
  }, []);

  function change(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : name === "phone" ? value.replace(/\D/g, "") : value }));
    if (name === "street") {
      setAddressVerified(false);
      setPlaceId("");
    }
    setValidation("");
  }

  function changeProvince(code) {
    setProvinceCode(code); setDistrictCode(""); setWardCode(""); setDistricts([]); setWards([]); setValidation(""); setLocationError("");
    setLocationLoading((current) => ({ ...current, districts: Boolean(code), wards: false }));
  }

  function changeDistrict(code) {
    setDistrictCode(code); setWardCode(""); setWards([]); setValidation(""); setLocationError("");
    setLocationLoading((current) => ({ ...current, wards: Boolean(code) }));
  }

  async function submit(event) {
    event.preventDefault();
    const street = form.street.trim();
    const phone = form.phone.trim();
    if (!/^\d{10}$/.test(phone)) return setValidation("Số điện thoại phải gồm đúng 10 chữ số.");
    if (!provinceCode || !districtCode || !wardCode || !street) return setValidation("Vui lòng nhập đầy đủ tỉnh/thành phố, quận/huyện, phường/xã và số nhà, tên đường.");
    const province = provinces.find((item) => String(item.code) === provinceCode)?.name;
    const district = districts.find((item) => String(item.code) === districtCode)?.name;
    const ward = wards.find((item) => String(item.code) === wardCode)?.name;
    const address = `${street}, ${ward}, ${district}, ${province}`;
    if (address.length > 255) return setValidation("Địa chỉ không được quá 255 ký tự.");
    await onSubmit({ phone, address, isDefault: form.isDefault });
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`phone-${initialValue.id || "new"}`}>Số điện thoại <b>*</b></label>
        <input id={`phone-${initialValue.id || "new"}`} name="phone" value={form.phone} onChange={change} inputMode="numeric" pattern="[0-9]*" maxLength={10} placeholder="Ví dụ: 0901234567" disabled={submitting} />
        <small>{form.phone.length}/10</small>
      </div>
      <div className={styles.field}>
        <label htmlFor={`province-${initialValue.id || "new"}`}>Tỉnh/Thành phố <b>*</b></label>
        <SearchableSelect id={`province-${initialValue.id || "new"}`} options={provinces} value={provinceCode} onChange={changeProvince} placeholder="Chọn Tỉnh/Thành phố" loading={locationLoading.provinces} disabled={submitting} />
      </div>
      <div className={styles.field}>
        <label htmlFor={`district-${initialValue.id || "new"}`}>Quận/Huyện <b>*</b></label>
        <SearchableSelect id={`district-${initialValue.id || "new"}`} options={districts} value={districtCode} onChange={changeDistrict} placeholder="Chọn Quận/Huyện" loading={locationLoading.districts} disabled={submitting || !provinceCode} />
      </div>
      <div className={styles.field}>
        <label htmlFor={`ward-${initialValue.id || "new"}`}>Phường/Xã/Đặc khu <b>*</b></label>
        <SearchableSelect id={`ward-${initialValue.id || "new"}`} options={wards} value={wardCode} onChange={(code) => { setWardCode(code); setValidation(""); }} placeholder="Chọn Phường/Xã" loading={locationLoading.wards} disabled={submitting || !districtCode} />
      </div>
      <div className={styles.field}>
        <label htmlFor={`street-${initialValue.id || "new"}`}>Số nhà, tên đường <b>*</b></label>
        <input ref={streetInputRef} id={`street-${initialValue.id || "new"}`} name="street" value={form.street} onChange={change} maxLength={150} placeholder="Ví dụ: 123 Nguyễn Trãi" disabled={submitting} data-place-id={placeId || undefined} aria-describedby={`street-warning-${initialValue.id || "new"}`} />
        {!addressVerified && <p id={`street-warning-${initialValue.id || "new"}`} className={styles.addressWarning} role="status">Địa chỉ này chưa được xác minh trên bản đồ. Vui lòng kiểm tra kỹ để tránh giao hàng sai.</p>}
      </div>
      <label className={`${styles.checkbox} ${styles.fullField}`}>
        <input type="checkbox" name="isDefault" checked={form.isDefault} onChange={change} disabled={submitting} />
        <span>Đặt làm địa chỉ mặc định</span>
      </label>
      {locationError && <p className={`${styles.formError} ${styles.fullField}`} role="alert">{locationError}</p>}
      {validation && <p className={`${styles.formError} ${styles.fullField}`} role="alert">{validation}</p>}
      <div className={`${styles.formActions} ${styles.fullField}`}>
        {onCancel && <button type="button" className={styles.secondaryButton} onClick={onCancel} disabled={submitting}>Hủy</button>}
        <button type="submit" className={styles.primaryButton} disabled={submitting || Object.values(locationLoading).some(Boolean) || Boolean(locationError)}>
          {submitting && <LoaderCircle size={16} className={styles.spinner} />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function AddressCardMenu({ profile, pendingAction, onEdit, onSetDefault, onDelete }) {
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  return (
    <div ref={rootRef} className={styles.addressMenu}>
      <button type="button" className={styles.addressMenuTrigger} aria-label="Tùy chọn địa chỉ" onClick={() => setOpen((current) => !current)}>
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className={styles.addressMenuList} role="menu">
          {!profile.isDefault && (
            <button type="button" role="menuitem" disabled={Boolean(pendingAction)} onClick={() => { setOpen(false); onSetDefault(profile.id); }}>
              <Star size={14} /> Đặt mặc định
            </button>
          )}
          <button type="button" role="menuitem" disabled={Boolean(pendingAction)} onClick={() => { setOpen(false); onEdit(profile.id); }}>
            <Pencil size={14} /> Sửa
          </button>
          <button type="button" role="menuitem" className={styles.addressMenuDanger} disabled={Boolean(pendingAction)} onClick={() => { setOpen(false); onDelete(profile); }}>
            <Trash2 size={14} /> Xóa
          </button>
        </div>
      )}
    </div>
  );
}

function ToggleSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.toggle} ${checked ? styles.toggleOn : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.toggleThumb} />
    </button>
  );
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

  const sectionRefs = {
    personal: useRef(null),
    address: useRef(null),
    security: useRef(null),
    notifications: useRef(null),
  };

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
                ref={sectionRefs.personal}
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
                ref={sectionRefs.address}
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
                  ref={sectionRefs.security}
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
                  ref={sectionRefs.notifications}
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
