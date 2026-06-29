import styles from "./CheckoutComponents.module.css";

export default function CheckoutShippingInfo({ shipping, onChange }) {
  function updateField(field, value) {
    onChange?.({ ...shipping, [field]: value });
  }

  return (
    <div className={styles.infoCard}>
      <div className={styles.infoCardHeader}>
        <span className={styles.infoCardLabel}>Thông tin giao hàng</span>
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
            placeholder="0901234567"
          />
        </label>
        <label className={styles.shippingFieldFull}>
          <span>Địa chỉ giao hàng</span>
          <input
            value={shipping.address}
            onChange={(event) => updateField("address", event.target.value)}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
          />
        </label>
      </div>
    </div>
  );
}
