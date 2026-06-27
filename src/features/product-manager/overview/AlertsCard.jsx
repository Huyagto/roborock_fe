import styles from "./AlertsCard.module.css";

export default function AlertsCard() {
  return (
    <section className={styles.alertsSection}>
      <h2 className={styles.sectionTitle}>Alerts</h2>
      <div className={styles.card}>
        <h3 className={styles.cardHeading}>Get alerted for anomalies</h3>
        <p className={styles.cardDescription}>
          Automatically monitor your projects for anomalies and get notified.
        </p>
        <button className={styles.upgradeBtn}>
          Upgrade to Observability Plus
        </button>
      </div>
    </section>
  );
}
