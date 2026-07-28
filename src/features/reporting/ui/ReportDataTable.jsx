import styles from "../styles/ReportCenter.module.css";

function TableSkeleton() {
  return (
    <div className={styles.tableSkeleton} role="status" aria-label="Đang tải dữ liệu báo cáo">
      {Array.from({ length: 5 }, (_, index) => <span key={index} />)}
    </div>
  );
}

export default function ReportDataTable({ columns, rows, loading, error, emptyText }) {
  if (loading) return <TableSkeleton />;
  if (error) return <div className={styles.errorState} role="alert"><strong>Không thể tải dữ liệu báo cáo.</strong><span>{error}</span></div>;
  if (!rows.length) return <div className={styles.emptyState}><strong>Chưa có dữ liệu trong khoảng đã chọn</strong><span>{emptyText}</span></div>;

  return (
    <div className={styles.tableScroller}>
      <table className={styles.reportTable}>
        <thead>
          <tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || row.periodKey || index}>
              {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
