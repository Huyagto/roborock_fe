import styles from "../views/RoleWorkbenchPage.module.css";

export default function SupervisorOverviewSection({
  activeId,
  overview,
  MetricGrid,
  Table,
  supervisorOrderStatusRows,
  supervisorEmployeeSalesRows,
  money,
  branchReportNote,
  setBranchReportNote,
  submitBranchReport,
  loading,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{activeId === "reports" ? "Báo cáo chi nhánh" : "Tổng quan chi nhánh"}</h2>
            <p>Theo dõi doanh thu, số đơn theo trạng thái, KPI nhân viên và gửi báo cáo lên cấp trên.</p>
          </div>
        </div>
        {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan chi nhánh.</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Số đơn theo trạng thái</h2>
            <p>Gồm đơn POS và đơn online trong phạm vi chi nhánh của supervisor.</p>
          </div>
        </div>
        <Table
          rows={supervisorOrderStatusRows}
          columns={[
            { key: "status", label: "Trạng thái" },
            { key: "count", label: "Số đơn" },
          ]}
          emptyText="Chưa có dữ liệu trạng thái đơn hàng."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Doanh thu theo nhân viên</h2>
            <p>Báo cáo bán hàng theo nhân viên để theo dõi năng suất và hiệu quả ca làm.</p>
          </div>
        </div>
        <Table
          rows={supervisorEmployeeSalesRows}
          columns={[
            { key: "staffName", label: "Nhân viên" },
            { key: "totalOrders", label: "Tổng đơn" },
            { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
            { key: "pendingOrders", label: "Đơn chờ xử lý" },
          ]}
          emptyText="Chưa có dữ liệu doanh thu theo nhân viên."
        />
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Gửi báo cáo chi nhánh lên manager</h2>
            <p>Supervisor có thể gửi báo cáo tóm tắt lên Operations Manager kèm ghi chú điều phối.</p>
          </div>
        </div>
        <div className={styles.formGrid}>
          <label className={styles.fullSpan}>
            Ghi chú báo cáo
            <textarea value={branchReportNote} onChange={(event) => setBranchReportNote(event.target.value)} placeholder="Ví dụ: thiếu hàng ở nhóm robot, cần điều phối tồn từ Q7..." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitBranchReport} disabled={loading}>Gửi báo cáo chi nhánh</button>
          </div>
        </div>
      </section>
    </section>
  );
}
