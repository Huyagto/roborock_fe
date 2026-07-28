import ReportDataTable from "../ReportDataTable";
import styles from "../../styles/ReportCenter.module.css";
import { formatReportCurrency } from "../../logic/revenue/revenue.utils.js";
import { formatNumber } from "@/shared/lib/formatters";

export default function RevenueTable({ rows, money, loading, error, pagination, PaginationControls }) {
  const columns = [
    { key: "periodLabel", label: "Mốc thời gian" },
    { key: "posRevenue", label: "POS", render: (row) => formatReportCurrency(row.posRevenue, money) },
    { key: "onlineRevenue", label: "Online", render: (row) => formatReportCurrency(row.onlineRevenue, money) },
    { key: "totalRevenue", label: "Tổng doanh thu", render: (row) => <strong>{formatReportCurrency(row.totalRevenue, money)}</strong> },
    { key: "totalOrders", label: "Tổng đơn", render: (row) => formatNumber(row.totalOrders) },
  ];

  return (
    <section className={styles.contentCard} aria-labelledby="revenue-table-title">
      <header className={styles.cardHeader}>
        <div><h2 id="revenue-table-title">Chi tiết doanh thu</h2><p>Dữ liệu trong bảng dùng cùng phạm vi với biểu đồ phía trên.</p></div>
      </header>
      <ReportDataTable columns={columns} rows={rows} loading={loading} error={error} emptyText="Không có giao dịch hoàn tất trong khoảng thời gian này." />
      {!loading && !error ? <PaginationControls {...pagination} onPageChange={pagination.setPage} /> : null}
    </section>
  );
}
