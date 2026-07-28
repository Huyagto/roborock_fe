import styles from "../../../styles/error/order-summary-bar/OrderSummaryBar.module.css";

export default function OrderSummaryBar({ reference, totalAmount, product, status = "Chờ xác nhận" }) {
  return (
    <div className={styles.summaryBar}>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Mã tham chiếu</span>
        <span className={styles.columnValue}>{reference}</span>
      </div>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Tổng tiền</span>
        <span className={styles.columnValue}>{totalAmount}</span>
      </div>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Sản phẩm</span>
        <span className={styles.columnValue}>{product}</span>
      </div>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Trạng thái</span>
        <span className={styles.statusValue}>
          <span className={styles.statusDot} />
          {status}
        </span>
      </div>
    </div>
  );
}
