import styles from "@/features/workbench/views/RoleWorkbenchPage.module.css";
import { money } from "@/features/workbench/utils/workbenchShared";

export function Table({ columns, rows, emptyText = "Chưa có dữ liệu." }) {
  if (!rows.length) return <div className={styles.emptyBox}>{emptyText}</div>;

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PaginationControls({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalItems <= pageSize) return null;

  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <div className={styles.paginationBar}>
      <span>{firstItem}-{lastItem} / {totalItems}</span>
      <div className={styles.paginationActions}>
        <button type="button" onClick={() => onPageChange(1)} disabled={page === 1}>Đầu</button>
        <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1}>Trước</button>
        <strong>{page} / {totalPages}</strong>
        <button type="button" onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}>Sau</button>
        <button type="button" onClick={() => onPageChange(totalPages)} disabled={page === totalPages}>Cuối</button>
      </div>
    </div>
  );
}

export function MetricGrid({ overview }) {
  const metrics = [
    { label: "Chi nhánh", value: overview.branchCount || 0 },
    { label: "SKU tồn kho", value: overview.inventorySkuCount || 0 },
    { label: "Đơn vị khả dụng", value: overview.availableUnits || 0 },
    { label: "Đơn vị lỗi", value: overview.faultyUnits || 0 },
    { label: "Transfer pending", value: overview.pendingTransfers || 0 },
    { label: "Kiểm kê draft", value: overview.stocktakingDrafts || 0 },
    { label: "Ca đang mở", value: overview.openShifts || 0 },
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
      <article className={styles.metricCard}>
        <span>Doanh thu POS</span>
        <strong>{money(overview.posRevenue)}</strong>
      </article>
      <article className={styles.metricCard}>
        <span>Doanh thu online</span>
        <strong>{money(overview.onlineRevenue)}</strong>
      </article>
    </div>
  );
}
