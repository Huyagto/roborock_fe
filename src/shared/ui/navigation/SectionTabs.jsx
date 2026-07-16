import styles from "./SectionTabs.module.css";

export default function SectionTabs({ activeId, ariaLabel, items, onSelect }) {
  return (
    <nav className={styles.nav} aria-label={ariaLabel}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={activeId === item.id ? styles.active : ""}
          aria-current={activeId === item.id ? "page" : undefined}
          onClick={() => onSelect(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
