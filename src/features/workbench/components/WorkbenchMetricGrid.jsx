import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import { money } from "@/features/workbench/domain/workbenchPublicApi";

export default function WorkbenchMetricGrid({ overview }) {
  const metrics = [
    { label: "Chi nhánh", value: overview.branchCount || 0 },
    { label: "SKU tồn kho", value: overview.inventorySkuCount || 0 },
    { label: "Đơn vị khả dụng", value: overview.availableUnits || 0 },
    { label: "Đơn vị lỗi", value: overview.faultyUnits || 0 },
    { label: "Chuyển kho chờ xử lý", value: overview.pendingTransfers || 0 },
    { label: "Kiểm kê chưa gửi", value: overview.stocktakingDrafts || 0 },
    { label: "Đơn online trễ", value: overview.pendingOrders || 0 },
  ];

  return (
    <div className={styles.metricGrid}>
      {metrics.map((metric) => (
        <article key={metric.label} className={styles.metricCard}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
        </article>
      ))}
      <article className={styles.metricCard}><span>Doanh thu POS</span><strong>{money(overview.posRevenue)}</strong></article>
      <article className={styles.metricCard}><span>Doanh thu online</span><strong>{money(overview.onlineRevenue)}</strong></article>
    </div>
  );
}
