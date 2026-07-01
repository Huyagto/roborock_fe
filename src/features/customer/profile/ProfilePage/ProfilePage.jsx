"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, LoaderCircle, MapPin, Pencil, Plus, RotateCw, Star, Trash2, UserRound } from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import { useProfiles } from "../hooks/useProfiles";
import styles from "./ProfilePage.module.css";

const EMPTY_FORM = { phone: "", address: "", isDefault: false };
const PROVINCES_API = "https://provinces.open-api.vn/api/v2";
let googlePlacesPromise;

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
  if (parts.length < 3) return { street: address, wardName: "", provinceName: "" };
  if (parts.length === 3) return { street: parts[0], wardName: parts[1], provinceName: parts[2] };
  return { street: parts.slice(0, -3).join(", "), wardName: parts.at(-3), provinceName: parts.at(-1) };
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
  const [wards, setWards] = useState([]);
  const [provinceCode, setProvinceCode] = useState("");
  const [wardCode, setWardCode] = useState("");
  const [locationLoading, setLocationLoading] = useState({ provinces: true, wards: false });
  const [locationError, setLocationError] = useState("");
  const [validation, setValidation] = useState("");
  const [addressVerified, setAddressVerified] = useState(false);
  const [placeId, setPlaceId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${PROVINCES_API}/p/`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data) => {
        setProvinces(data);
        const matched = data.find((item) => item.name === initialAddress.provinceName);
        if (matched) {
          setLocationLoading((current) => ({ ...current, wards: true }));
          setProvinceCode(String(matched.code));
        }
        setLocationError("");
      })
      .catch((error) => { if (error.name !== "AbortError") setLocationError("Không thể tải danh sách tỉnh/thành phố. Vui lòng thử lại."); })
      .finally(() => setLocationLoading((current) => ({ ...current, provinces: false })));
    return () => controller.abort();
  }, [initialAddress.provinceName]);

  useEffect(() => {
    if (!provinceCode) return;
    const controller = new AbortController();
    fetch(`${PROVINCES_API}/w/?province=${provinceCode}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data) => {
        const items = data || [];
        setWards(items);
        const matched = items.find((item) => item.name === initialAddress.wardName);
        if (matched) setWardCode(String(matched.code));
        setLocationError("");
      })
      .catch((error) => { if (error.name !== "AbortError") setLocationError("Không thể tải danh sách phường/xã/đặc khu. Vui lòng thử lại."); })
      .finally(() => setLocationLoading((current) => ({ ...current, wards: false })));
    return () => controller.abort();
  }, [provinceCode, initialAddress.wardName]);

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
    setProvinceCode(code); setWardCode(""); setWards([]); setValidation(""); setLocationError("");
    setLocationLoading((current) => ({ ...current, wards: Boolean(code) }));
  }

  async function submit(event) {
    event.preventDefault();
    const street = form.street.trim();
    const phone = form.phone.trim();
    if (!/^\d{10}$/.test(phone)) return setValidation("Số điện thoại phải gồm đúng 10 chữ số.");
    if (!provinceCode || !wardCode || !street) return setValidation("Vui lòng nhập đầy đủ tỉnh/thành phố, phường/xã/đặc khu và số nhà, tên đường.");
    const province = provinces.find((item) => String(item.code) === provinceCode)?.name;
    const ward = wards.find((item) => String(item.code) === wardCode)?.name;
    const address = `${street}, ${ward}, ${province}`;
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
        <label htmlFor={`ward-${initialValue.id || "new"}`}>Phường/Xã/Đặc khu <b>*</b></label>
        <SearchableSelect id={`ward-${initialValue.id || "new"}`} options={wards} value={wardCode} onChange={(code) => { setWardCode(code); setValidation(""); }} placeholder="Chọn Phường/Xã" loading={locationLoading.wards} disabled={submitting || !provinceCode} />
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
