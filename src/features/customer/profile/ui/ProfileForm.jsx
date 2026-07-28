"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { splitVietnameseAddress } from "@/features/customer/address/logic/model/addressParsing";
import useVietnamAdministrativeAreas from "@/features/customer/address/logic/hooks/useVietnamAdministrativeAreas";
import SearchableSelect from "./SearchableSelect";
import styles from "../styles/profile-page/ProfilePage.module.css";
import { profileInputSchema } from "../logic/api/profileSchemas";
import { publicEnv } from "@/shared/validation/env";

const EMPTY_FORM = { phone: "", address: "", isDefault: false };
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

function splitAddress(address = "") {
  return splitVietnameseAddress(address);
}

export default function ProfileForm({ initialValue = EMPTY_FORM, submitting, submitLabel, onSubmit, onCancel }) {
  const initialAddress = useMemo(() => splitAddress(initialValue.address), [initialValue.address]);
  const streetInputRef = useRef(null);
  const [form, setForm] = useState({
    phone: initialValue.phone || "",
    street: initialAddress.street,
    isDefault: Boolean(initialValue.isDefault),
  });
  const [provinceCode, setProvinceCode] = useState("");
  const [wardCode, setWardCode] = useState("");
  const { provinces, wards, loading: locationLoading, error: locationError } = useVietnamAdministrativeAreas(provinceCode);
  const [validation, setValidation] = useState("");
  const [addressVerified, setAddressVerified] = useState(false);
  const [placeId, setPlaceId] = useState("");

  useEffect(() => {
    if (provinceCode || !initialAddress.provinceName) return;
    const matched = provinces.find((item) => item.name === initialAddress.provinceName);
    if (!matched) return;
    const timer = window.setTimeout(() => setProvinceCode(String(matched.code)), 0);
    return () => window.clearTimeout(timer);
  }, [initialAddress.provinceName, provinceCode, provinces]);

  useEffect(() => {
    if (wardCode || !initialAddress.wardName) return;
    const matched = wards.find((item) => item.name === initialAddress.wardName);
    if (!matched) return;
    const timer = window.setTimeout(() => setWardCode(String(matched.code)), 0);
    return () => window.clearTimeout(timer);
  }, [initialAddress.wardName, wardCode, wards]);

  useEffect(() => {
    let cancelled = false;
    let placeListener;

    loadGooglePlaces(publicEnv.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY).then((google) => {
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
    setProvinceCode(code);
    setWardCode("");
    setValidation("");
  }

  async function submit(event) {
    event.preventDefault();
    const street = form.street.trim();
    const phone = form.phone.trim();
    if (!/^\d{10}$/.test(phone)) return setValidation("Số điện thoại phải gồm đúng 10 chữ số.");
    if (!provinceCode || !wardCode || !street) return setValidation("Vui lòng nhập đầy đủ tỉnh/thành mới, phường/xã/đặc khu mới và số nhà, tên đường.");
    const province = provinces.find((item) => String(item.code) === provinceCode)?.name;
    const ward = wards.find((item) => String(item.code) === wardCode)?.name;
    const address = `${street}, ${ward}, ${province}`;
    const result = profileInputSchema.safeParse({ phone, address, isDefault: form.isDefault });
    if (!result.success) return setValidation(result.error.issues[0]?.message || "Dữ liệu không hợp lệ.");
    await onSubmit(result.data);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`phone-${initialValue.id || "new"}`}>Số điện thoại <b>*</b></label>
        <input id={`phone-${initialValue.id || "new"}`} name="phone" value={form.phone} onChange={change} inputMode="numeric" pattern="[0-9]*" maxLength={10} placeholder="Ví dụ: 0901234567" disabled={submitting} />
        <small>{form.phone.length}/10</small>
      </div>
      <div className={styles.field}>
        <label htmlFor={`province-${initialValue.id || "new"}`}>Tỉnh/Thành phố mới <b>*</b></label>
        <SearchableSelect id={`province-${initialValue.id || "new"}`} options={provinces} value={provinceCode} onChange={changeProvince} placeholder="Chọn Tỉnh/Thành phố mới" loading={locationLoading.provinces} disabled={submitting} />
      </div>
      <div className={styles.field}>
        <label htmlFor={`ward-${initialValue.id || "new"}`}>Phường/Xã/Đặc khu mới <b>*</b></label>
        <SearchableSelect id={`ward-${initialValue.id || "new"}`} options={wards} value={wardCode} onChange={(code) => { setWardCode(code); setValidation(""); }} placeholder="Chọn Phường/Xã/Đặc khu mới" loading={locationLoading.wards} disabled={submitting || !provinceCode} />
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

