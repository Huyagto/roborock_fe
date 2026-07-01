import { STATUS_TABS } from "../../utils/orderStatus";
import styles from "./OrderStatusTabs.module.css";

export default function OrderStatusTabs({ active, onChange }) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Order status">
      {STATUS_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          className={`${styles.tab} ${active === tab.key ? styles.tabActive : ""}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
