import { useCallback, useEffect, useRef, useState } from "react";
import { customerApi } from "@/features/customer/api/customerApi";
import styles from "./CheckoutComponents.module.css";

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase().trim();
}

function locationNameMatches(left, right) {
  const a = normalize(left).replace(/^(thanh pho|tinh|phuong|xa|dac khu)\s+/, "");
  const b = normalize(right).replace(/^(thanh pho|tinh|phuong|xa|dac khu)\s+/, "");
  return Boolean(a && b && (a === b || a.includes(b) || b.includes(a)));
}

function composeAddress(value) {
  return [value.addressLine, value.wardName, value.provinceName]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .join(", ");
}

function mapProvinceRow(row) {
  return {
    provinceId: String(row?.provinceId ?? row?.code ?? ""),
    provinceName: row?.provinceName || row?.name || "",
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
  const shippingRef = useRef(shipping);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [locationError, setLocationError] = useState("");
  const requiresAdministrativeRefresh = !useCustomShipping && (!shipping.provinceId || !shipping.wardCode);

  useEffect(() => {
    shippingRef.current = shipping;
  }, [shipping]);

  const updateAddressSelection = useCallback((patch, changedField) => {
    const next = { ...shippingRef.current, ...patch };
    next.address = composeAddress(next);
    onChange?.(next, changedField);
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;

    customerApi.listAdministrativeProvinces()
      .then((rows) => {
        if (cancelled) return;
        const nextRows = rows.map(mapProvinceRow).filter((row) => row.provinceId);
        setProvinces(nextRows);
        setLocationError("");

        if (!shipping.provinceId && shipping.provinceName) {
          const matched = nextRows.find((row) => locationNameMatches(row.provinceName, shipping.provinceName));
          if (matched) {
            updateAddressSelection(
              {
                provinceId: String(matched.provinceId),
                provinceName: matched.provinceName,
              },
              "hydrateProvinceId",
            );
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProvinces([]);
          setLocationError("Không thể tải danh sách tỉnh/thành phố mới.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shipping.provinceId, shipping.provinceName, updateAddressSelection]);

  useEffect(() => {
    if (!shipping.provinceId) return;

    let cancelled = false;

    customerApi.listAdministrativeWards(shipping.provinceId)
      .then((rows) => {
        if (cancelled) return;
        const nextRows = rows.map(mapWardRow).filter((row) => row.wardCode);
        setWards(nextRows);
        setLocationError("");

        if (!shipping.wardCode && shipping.wardName) {
          const matched = nextRows.find((row) => locationNameMatches(row.wardName, shipping.wardName));
          if (matched) {
            updateAddressSelection(
              {
                wardCode: String(matched.wardCode),
                wardName: matched.wardName,
              },
              "hydrateWardCode",
            );
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWards([]);
          setLocationError("Không thể tải danh sách phường/xã/đặc khu mới.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [shipping.provinceId, shipping.wardCode, shipping.wardName, updateAddressSelection]);

  function updateField(field, value) {
    const nextValue = field === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    if (field === "addressLine") return updateAddressSelection({ addressLine: nextValue }, field);
    onChange?.({ ...shipping, [field]: nextValue }, field);
  }

  function selectProvince(provinceId) {
    const selected = provinces.find((row) => String(row.provinceId) === provinceId);
    setWards([]);
    updateAddressSelection(
      {
        provinceId,
        provinceName: selected?.provinceName || "",
        districtId: "",
        districtName: "",
        wardCode: "",
        wardName: "",
      },
      "provinceId",
    );
  }

  function selectWard(wardCode) {
    const selected = wards.find((row) => String(row.wardCode) === wardCode);
    updateAddressSelection(
      {
        wardCode,
        wardName: selected?.wardName || "",
        districtId: "",
        districtName: "",
      },
      "wardCode",
    );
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
      {requiresAdministrativeRefresh ? (
        <div className={styles.savedAddressNotice}>
          <p className={styles.summaryHint} role="status">Địa chỉ đã lưu này đang theo dữ liệu cũ. Hãy chọn `Nhập địa chỉ khác` nếu bạn muốn cập nhật lại theo tỉnh/phường mới.</p>
          <button type="button" className={styles.inlineAction} onClick={() => onUseCustomShipping?.()}>
            Nhập lại theo địa chỉ mới
          </button>
        </div>
      ) : null}
      {useCustomShipping ? (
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
          <span>Tỉnh/Thành phố mới</span>
          <select value={shipping.provinceId || ""} onChange={(event) => selectProvince(event.target.value)} disabled={!provinces.length}>
            <option value="">Chọn tỉnh/thành phố mới</option>
            {provinces.map((row) => <option key={row.provinceId} value={row.provinceId}>{row.provinceName}</option>)}
          </select>
        </label>
        <label className={styles.shippingField}>
          <span>Phường/Xã/Đặc khu mới</span>
          <select value={shipping.wardCode || ""} onChange={(event) => selectWard(event.target.value)} disabled={!shipping.provinceId}>
            <option value="">Chọn phường/xã/đặc khu mới</option>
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
      ) : null}
    </div>
  );
}
