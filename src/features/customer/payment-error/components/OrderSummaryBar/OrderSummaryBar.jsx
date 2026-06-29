import styles from "./OrderSummaryBar.module.css";

export default function OrderSummaryBar({ reference, totalAmount, product, status = "Pending" }) {
  return (
    <div className={styles.summaryBar}>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Reference</span>
        <span className={styles.columnValue}>{reference}</span>
      </div>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Total Amount</span>
        <span className={styles.columnValue}>{totalAmount}</span>
      </div>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Product</span>
        <span className={styles.columnValue}>{product}</span>
      </div>
      <div className={styles.summaryColumn}>
        <span className={styles.columnLabel}>Status</span>
        <span className={styles.statusValue}>
          <span className={styles.statusDot} />
          {status}
        </span>
      </div>
    </div>
  );
}
