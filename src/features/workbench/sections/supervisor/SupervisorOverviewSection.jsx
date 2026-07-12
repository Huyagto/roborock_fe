import { useMemo, useState } from "react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function SupervisorOverviewSection({
  activeId,
  overview,
  MetricGrid,
  Table,
  PaginationControls,
  supervisorOrderStatusRows,
  supervisorEmployeeSalesRows,
  money,
  branchReportNote,
  setBranchReportNote,
  submitBranchReport,
  loading,
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const [dayPage, setDayPage] = useState(1);
  const [monthPage, setMonthPage] = useState(1);
  const [yearPage, setYearPage] = useState(1);
  const pageSize = 6;

  const buildPagedConfig = (rows, page) => {
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;

    return {
      rows: rows.slice(start, start + pageSize),
      totalItems: rows.length,
      totalPages,
      safePage,
    };
  };

  const dayConfig = useMemo(() => buildPagedConfig(reportRevenueByDayRows, dayPage), [dayPage, reportRevenueByDayRows]);
  const monthConfig = useMemo(() => buildPagedConfig(reportRevenueByMonthRows, monthPage), [monthPage, reportRevenueByMonthRows]);
  const yearConfig = useMemo(() => buildPagedConfig(reportRevenueByYearRows, yearPage), [yearPage, reportRevenueByYearRows]);

  const reportColumns = [
    { key: "periodLabel", label: "Mốc thời gian" },
    { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
    { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
    { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
    { key: "totalOrders", label: "Tổng đơn" },
  ];

  if (activeId === "reports") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Báo cáo chi nhánh</h2>
              <p>Tách riêng báo cáo ngày, tháng, năm để supervisor so sánh nhanh và dễ đọc hơn.</p>
            </div>
          </div>
          {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan chi nhánh.</div>}
        </section>

        <section className={styles.reportGrid}>
          <article className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo ngày</h2>
                <p>Các mốc gần nhất trong phạm vi chi nhánh đang quản lý.</p>
              </div>
            </div>
            <Table rows={dayConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo ngày." />
            <PaginationControls page={dayConfig.safePage} totalPages={dayConfig.totalPages} totalItems={dayConfig.totalItems} pageSize={pageSize} onPageChange={setDayPage} />
          </article>

          <article className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo tháng</h2>
                <p>Theo dõi xu hướng doanh thu theo từng tháng.</p>
              </div>
            </div>
            <Table rows={monthConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo tháng." />
            <PaginationControls page={monthConfig.safePage} totalPages={monthConfig.totalPages} totalItems={monthConfig.totalItems} pageSize={pageSize} onPageChange={setMonthPage} />
          </article>

          <article className={`${styles.panel} ${styles.reportPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Doanh thu theo năm</h2>
                <p>Tóm tắt doanh thu dài hạn theo từng năm.</p>
              </div>
            </div>
            <Table rows={yearConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo năm." />
            <PaginationControls page={yearConfig.safePage} totalPages={yearConfig.totalPages} totalItems={yearConfig.totalItems} pageSize={pageSize} onPageChange={setYearPage} />
          </article>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Gửi báo cáo chi nhánh lên manager</h2>
              <p>Giữ lại một khối hành động rõ ràng để supervisor báo cáo nhanh khi cần.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label className={styles.fullSpan}>
              Ghi chú báo cáo
              <textarea value={branchReportNote} onChange={(event) => setBranchReportNote(event.target.value)} placeholder="Ví dụ: thiếu hàng ở nhóm robot, cần điều phối tồn từ chi nhánh Tân Hưng..." />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={submitBranchReport} disabled={loading}>Gửi báo cáo chi nhánh</button>
            </div>
          </div>
        </section>
      </section>
    );
  }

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
            <p>Báo cáo bán hàng theo nhân viên để theo dõi năng suất và hiệu quả trong ngày.</p>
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
            <textarea value={branchReportNote} onChange={(event) => setBranchReportNote(event.target.value)} placeholder="Ví dụ: thiếu hàng ở nhóm robot, cần điều phối tồn từ chi nhánh Tân Hưng..." />
          </label>
          <div className={styles.formActions}>
            <button type="button" onClick={submitBranchReport} disabled={loading}>Gửi báo cáo chi nhánh</button>
          </div>
        </div>
      </section>
    </section>
  );
}
