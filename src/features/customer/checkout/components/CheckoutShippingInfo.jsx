import { useCallback, useEffect, useState } from "react";
import { customerApi } from "@/features/customer/api/customerApi";
import styles from "./CheckoutComponents.module.css";

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase().trim();
}

function locationNameMatches(left, right) {
  const a = normalize(left).replace(/^(thanh pho|tinh|quan|huyen|phuong|xa)\s+/, "");
  const b = normalize(right).replace(/^(thanh pho|tinh|quan|huyen|phuong|xa)\s+/, "");
  return Boolean(a && b && (a === b || a.includes(b) || b.includes(a)));
}

function composeAddress(value) {
  return [value.addressLine, value.wardName, value.districtName, value.provinceName]
    .map((part) => String(part || "").trim()).filter(Boolean).join(", ");
}

function mapProvinceRow(row) {
  return {
    provinceId: String(row?.provinceId ?? row?.code ?? ""),
    provinceName: row?.provinceName || row?.name || "",
  };
}

function mapDistrictRow(row) {
  return {
    districtId: String(row?.districtId ?? row?.code ?? ""),
    districtName: row?.districtName || row?.name || "",
  };
}

function mapWardRow(row) {
  return {
    wardCode: String(row?.wardCode ?? row?.code ?? ""),
    wardName: row?.wardName || row?.name || "",
  };
}

export default function CheckoutShippingInfo({
  shipping,
  onChange,
  profiles = [],
  selectedProfileId = "",
  profileLoading = false,
  profileError = "",
  useCustomShipping = true,
  onSelectProfile,
  onUseCustomShipping,
}) {
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [locationError, setLocationError] = useState("");
  const updateAddressSelection = useCallback((patch, changedField) => {
    const next = { ...shipping, ...patch };
    next.address = composeAddress(next);
    onChange?.(next, changedField);
  }, [onChange, shipping]);

  useEffect(() => {
    let cancelled = false;
    customerApi.listGhnProvinces().then((rows) => {
      if (cancelled) return;
      const nextRows = rows.map(mapProvinceRow).filter((row) => row.provinceId);
      setProvinces(nextRows);
      setLocationError("");
      if (!shipping.provinceId && shipping.provinceName) {
        const matched = nextRows.find((row) => locationNameMatches(row.provinceName, shipping.provinceName));
        if (matched) updateAddressSelection({ provinceId: String(matched.provinceId), provinceName: matched.provinceName }, "hydrateProvinceId");
      }
    }).catch(() => {
      if (!cancelled) {
        setProvinces([]);
        setLocationError("Không thể tải danh sách tỉnh/thành phố từ GHN.");
      }
    });
    return () => { cancelled = true; };
  }, [shipping.provinceId, shipping.provinceName, updateAddressSelection]);

  useEffect(() => {
    if (!shipping.provinceId) return;
    let cancelled = false;
    customerApi.listGhnDistricts(shipping.provinceId).then((rows) => {
      if (cancelled) return;
      const nextRows = rows.map(mapDistrictRow).filter((row) => row.districtId);
      setDistricts(nextRows);
      setLocationError("");
      if (!shipping.districtId && shipping.districtName) {
        const matched = nextRows.find((row) => locationNameMatches(row.districtName, shipping.districtName));
        if (matched) updateAddressSelection({ districtId: String(matched.districtId), districtName: matched.districtName }, "hydrateDistrictId");
      }
    }).catch(() => {
      if (!cancelled) {
        setDistricts([]);
        setLocationError("Không thể tải danh sách quận/huyện từ GHN.");
      }
    });
    return () => { cancelled = true; };
  }, [shipping.provinceId, shipping.districtId, shipping.districtName, updateAddressSelection]);

  useEffect(() => {
    if (!shipping.districtId) return;
    let cancelled = false;
    customerApi.listGhnWards(shipping.districtId).then((rows) => {
      if (cancelled) return;
      const nextRows = rows.map(mapWardRow).filter((row) => row.wardCode);
      setWards(nextRows);
      setLocationError("");
      if (!shipping.wardCode && shipping.wardName) {
        const matched = nextRows.find((row) => locationNameMatches(row.wardName, shipping.wardName));
        if (matched) updateAddressSelection({ wardCode: String(matched.wardCode), wardName: matched.wardName }, "hydrateWardCode");
      }
    }).catch(() => {
      if (!cancelled) {
        setWards([]);
        setLocationError("Không thể tải danh sách phường/xã từ GHN.");
      }
    });
    return () => { cancelled = true; };
  }, [shipping.districtId, shipping.wardCode, shipping.wardName, updateAddressSelection]);

  function updateField(field, value) {
    const nextValue = field === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    if (field === "addressLine") return updateAddressSelection({ addressLine: nextValue }, field);
    onChange?.({ ...shipping, [field]: nextValue }, field);
  }

  function selectProvince(provinceId) {
    const selected = provinces.find((row) => String(row.provinceId) === provinceId);
    setDistricts([]); setWards([]);
    updateAddressSelection({ provinceId, provinceName: selected?.provinceName || "", districtId: "", districtName: "", wardCode: "", wardName: "" }, "provinceId");
  }

  function selectDistrict(districtId) {
    const selected = districts.find((row) => String(row.districtId) === districtId);
    setWards([]);
    updateAddressSelection({ districtId, districtName: selected?.districtName || "", wardCode: "", wardName: "" }, "districtId");
  }

  function selectWard(wardCode) {
    const selected = wards.find((row) => String(row.wardCode) === wardCode);
    updateAddressSelection({ wardCode, wardName: selected?.wardName || "" }, "wardCode");
  }

  return (
    <div className={styles.infoCard}>
      <div className={styles.infoCardHeader}>
        <span className={styles.infoCardLabel}>Thông tin giao hàng</span>
      </div>
      <div className={styles.paymentSection}>
        <span className={styles.paymentSectionLabel}>Địa chỉ đã lưu</span>
        {profileLoading ? (
          <p className={styles.shippingAddress}>Đang tải địa chỉ đã lưu...</p>
        ) : profileError ? (
          <p className={styles.summaryError}>{profileError}</p>
        ) : (
          <div className={styles.paymentOptions}>
            {profiles.map((profile) => {
              const selected = !useCustomShipping && String(selectedProfileId) === String(profile.id);
              return (
                <label key={profile.id} className={`${styles.paymentOption} ${selected ? styles.paymentOptionSelected : ""}`}>
                  <input
                    className={styles.paymentRadioInput}
                    type="radio"
                    name="shipping-profile"
                    checked={selected}
                    onChange={() => onSelectProfile?.(profile)}
                  />
                  <span className={`${styles.paymentRadio} ${selected ? styles.paymentRadioActive : ""}`} aria-hidden="true">
                    {selected && <span className={styles.paymentRadioDot} />}
                  </span>
                  <span className={styles.infoCardBody}>
                    <span className={styles.shippingName}>{profile.phone || "Chưa có số điện thoại"}</span>
                    <span className={styles.shippingAddress}>{profile.address || "Chưa có địa chỉ"}</span>
                  </span>
                  {profile.isDefault && <span className={styles.paymentBadge}>Mặc định</span>}
                </label>
              );
            })}
            <label className={`${styles.paymentOption} ${useCustomShipping ? styles.paymentOptionSelected : ""}`}>
              <input
                className={styles.paymentRadioInput}
                type="radio"
                name="shipping-profile"
                checked={useCustomShipping}
                onChange={() => onUseCustomShipping?.()}
              />
              <span className={`${styles.paymentRadio} ${useCustomShipping ? styles.paymentRadioActive : ""}`} aria-hidden="true">
                {useCustomShipping && <span className={styles.paymentRadioDot} />}
              </span>
              <span className={styles.paymentOptionLabel}>Nhập địa chỉ khác</span>
            </label>
          </div>
        )}
      </div>
      {locationError ? <p className={styles.summaryError} role="alert">{locationError}</p> : null}
      {!useCustomShipping && (!shipping.districtId || !shipping.wardCode) ? (
        <p className={styles.summaryHint} role="status">Địa chỉ đã lưu chưa có mã GHN. Vui lòng chọn lại quận/huyện và phường/xã.</p>
      ) : null}
      <div className={styles.shippingForm}>
        <label className={styles.shippingField}>
          <span>Người nhận</span>
          <input
            value={shipping.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="Nguyễn Văn A"
          />
        </label>
        <label className={styles.shippingField}>
          <span>Số điện thoại</span>
          <input
            value={shipping.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={10}
            placeholder="0901234567"
          />
        </label>
        <label className={styles.shippingField}>
          <span>Tỉnh/Thành phố</span>
          <select value={shipping.provinceId || ""} onChange={(event) => selectProvince(event.target.value)} disabled={!provinces.length}>
            <option value="">Chọn tỉnh/thành phố</option>
            {provinces.map((row) => <option key={row.provinceId} value={row.provinceId}>{row.provinceName}</option>)}
          </select>
        </label>
        <label className={styles.shippingField}>
          <span>Quận/Huyện</span>
          <select value={shipping.districtId || ""} onChange={(event) => selectDistrict(event.target.value)} disabled={!shipping.provinceId}>
            <option value="">Chọn quận/huyện</option>
            {districts.map((row) => <option key={row.districtId} value={row.districtId}>{row.districtName}</option>)}
          </select>
        </label>
        <label className={styles.shippingField}>
          <span>Phường/Xã</span>
          <select value={shipping.wardCode || ""} onChange={(event) => selectWard(event.target.value)} disabled={!shipping.districtId}>
            <option value="">Chọn phường/xã</option>
            {wards.map((row) => <option key={row.wardCode} value={row.wardCode}>{row.wardName}</option>)}
          </select>
        </label>
        <label className={styles.shippingField}>
          <span>Số nhà, tên đường</span>
          <input
            value={shipping.addressLine || ""}
            onChange={(event) => updateField("addressLine", event.target.value)}
            placeholder="Ví dụ: 123 Nguyễn Thị Thập"
          />
        </label>
      </div>
    </div>
  );
}
