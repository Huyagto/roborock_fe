import styles from "./DataLoadingState.module.css";

export default function DataLoadingState({ rows = 6, compact = false, label = "Đang tải dữ liệu" }) {
  return (
    <div
      className={`${styles.root}${compact ? ` ${styles.compact}` : ""}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <span className={styles.srOnly}>{label}</span>
      <div className={styles.toolbar} aria-hidden="true">
        <span className={styles.title} />
        <span className={styles.action} />
      </div>
      <div className={styles.table} aria-hidden="true">
        <div className={styles.header}>
          <span /><span /><span /><span />
        </div>
        {Array.from({ length: rows }, (_, index) => (
          <div className={styles.row} key={index}>
            <span /><span /><span /><span />
          </div>
        ))}
      </div>
    </div>
  );
}
