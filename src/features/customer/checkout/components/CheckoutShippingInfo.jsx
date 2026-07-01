import styles from "./CheckoutComponents.module.css";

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
  function updateField(field, value) {
    const nextValue = field === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    onChange?.({ ...shipping, [field]: nextValue }, field);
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
        <label className={styles.shippingFieldFull}>
          <span>Địa chỉ giao hàng</span>
          <input
            value={shipping.address}
            onChange={(event) => updateField("address", event.target.value)}
            placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
          />
        </label>
      </div>
    </div>
  );
}
