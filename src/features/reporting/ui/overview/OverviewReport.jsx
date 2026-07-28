import styles from "../../styles/ReportCenter.module.css";

export default function OverviewReport({ overview, MetricGrid, loading, error }) {
  if (loading) {
    return <div className={styles.overviewSkeleton} role="status" aria-label="Đang tải tổng quan">{Array.from({ length: 6 }, (_, index) => <span key={index} />)}</div>;
  }

  if (error && !overview) return <div className={styles.errorState} role="alert"><strong>Không thể tải báo cáo tổng quan.</strong><span>{error}</span></div>;

  return (
    <section id="report-panel-overview" role="tabpanel" aria-labelledby="report-tab-overview" className={styles.overviewPanel}>
      <header className={styles.cardHeader}>
        <div><h2>Tổng quan chỉ số</h2><p>Các chỉ số tổng hợp theo phạm vi quản lý hiện tại.</p></div>
      </header>
      {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyState}><strong>Chưa có dữ liệu tổng quan</strong><span>Dữ liệu sẽ xuất hiện khi hệ thống ghi nhận hoạt động.</span></div>}
    </section>
  );
}
