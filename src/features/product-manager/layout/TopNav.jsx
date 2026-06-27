import styles from "./TopNav.module.css";

export default function TopNav({ title = "Overview" }) {
  return (
    <header className={styles.topNav}>
      <h1 className={styles.pageTitle}>{title}</h1>
    </header>
  );
}
