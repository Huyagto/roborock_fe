import styles from "../styles/ReportCenter.module.css";
import { formatReportCurrency } from "../logic/revenue/revenue.utils.js";
import { formatNumber } from "@/shared/lib/formatters";

export default function ReportKpiGrid({ summary, money, loading }) {
  if (loading) {
    return <div className={styles.kpiSkeleton} role="status" aria-label="Đang tải chỉ số doanh thu">{Array.from({ length: 4 }, (_, index) => <span key={index} />)}</div>;
  }

  const metrics = [
    { label: "Tổng doanh thu", value: formatReportCurrency(summary.totalRevenue, money), emphasis: true },
    { label: "Doanh thu POS", value: formatReportCurrency(summary.posRevenue, money) },
    { label: "Doanh thu Online", value: formatReportCurrency(summary.onlineRevenue, money) },
    { label: "Tổng đơn", value: formatNumber(summary.totalOrders) },
  ];

  return (
    <section className={styles.kpiGrid} aria-label="Chỉ số doanh thu">
      {metrics.map((metric) => (
        <article key={metric.label} className={metric.emphasis ? styles.kpiPrimary : styles.kpiCard}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
        </article>
      ))}
    </section>
  );
}
