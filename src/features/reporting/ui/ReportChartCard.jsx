import styles from "../styles/ReportCenter.module.css";

export default function ReportChartCard({ title, description, children }) {
  return (
    <section className={styles.contentCard} aria-labelledby="revenue-chart-title">
      <header className={styles.cardHeader}>
        <div>
          <h2 id="revenue-chart-title">{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      <div className={styles.chartBody}>{children}</div>
    </section>
  );
}
