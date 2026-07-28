import ReportChartCard from "../ReportChartCard";
import ReportKpiGrid from "../ReportKpiGrid";
import RevenueChart from "./RevenueChart";
import RevenueTable from "./RevenueTable";
import styles from "../../styles/ReportCenter.module.css";

export default function RevenueReport({ rows, pagedRows, summary, money, loading, error, pagination, PaginationControls }) {
  return (
    <div id="report-panel-revenue" role="tabpanel" aria-labelledby="report-tab-revenue" className={styles.revenuePanel}>
      <ReportKpiGrid summary={summary} money={money} loading={loading} />
      <ReportChartCard title="Xu hướng doanh thu" description="POS và Online hiển thị theo cột; tổng doanh thu hiển thị bằng đường.">
        {loading ? <div className={styles.chartSkeleton} role="status" aria-label="Đang tải biểu đồ"><span /></div> : error && !rows.length ? <div className={styles.errorState} role="alert"><strong>Không thể tải biểu đồ doanh thu.</strong><span>{error}</span></div> : <RevenueChart rows={rows} money={money} />}
      </ReportChartCard>
      <RevenueTable rows={pagedRows} money={money} loading={loading} error={error && !rows.length ? error : ""} pagination={pagination} PaginationControls={PaginationControls} />
    </div>
  );
}
