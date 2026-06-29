import styles from "./CheckoutComponents.module.css";

export default function CheckoutShippingInfo({ shipping, onEdit }) {
  return (
    <div className={styles.infoCard}>
      <div className={styles.infoCardHeader}>
        <button className={styles.editLink} onClick={onEdit} type="button">
          Thay đổi
        </button>
        <span className={styles.infoCardLabel}>Thông tin giao hàng</span>
      </div>
      <div className={styles.infoCardBody}>
        <p className={styles.shippingName}>
          {shipping.name} &bull; {shipping.phone}
        </p>
        <p className={styles.shippingAddress}>{shipping.address}</p>
      </div>
    </div>
  );
}
