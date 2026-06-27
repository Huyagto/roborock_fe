import styles from "./UsageCard.module.css";

const usageItems = [
  { label: "Fast Data Transfer", value: "0 / 100\nGB", active: false },
  { label: "Fast Origin Transfer", value: "0 / 10\nGB", active: true },
  { label: "Edge Requests", value: "0 / 1M", active: false },
  { label: "Edge Request CPU Duration", value: "0 /\n1h", active: false },
];

export default function UsageCard() {
  return (
    <section className={styles.usageSection}>
      <h2 className={styles.sectionTitle}>Usage</h2>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.periodLabel}>Last 30 days</span>
          <button className={styles.upgradeBtn}>Upgrade</button>
        </div>
        <div className={styles.itemList}>
          {usageItems.map((item) => (
            <div
              key={item.label}
              className={`${styles.usageItem} ${item.active ? styles.usageItemActive : ""}`}
            >
              <div className={styles.itemLeft}>
                <div className={`${styles.itemIndicator} ${item.active ? styles.itemIndicatorActive : ""}`} />
                <span className={`${styles.itemLabel} ${item.active ? styles.itemLabelActive : ""}`}>
                  {item.label}
                </span>
              </div>
              <span className={styles.itemValue}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
