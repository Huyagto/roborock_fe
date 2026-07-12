import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function SystemLogsSection({
  Table, PaginationControls, dateTime,
  loginLogs, loginLogPagination, setLoginLogPage,
  activityLogs, activityLogPagination, setActivityLogPage,
  errorLogs, errorLogPagination, setErrorLogPage,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Login log</h2><p>Phiên đăng nhập được tổng hợp từ refresh token và trạng thái hiện tại của từng phiên.</p></div></div>
        <Table rows={loginLogs} columns={[
          { key: "createdAt", label: "Đăng nhập lúc", render: (row) => dateTime(row.createdAt) },
          { key: "user", label: "Người dùng", render: (row) => row.user?.email || "-" },
          { key: "role", label: "Role", render: (row) => row.user?.role?.name || "-" },
          { key: "status", label: "Trạng thái phiên" }, { key: "ipAddress", label: "IP" },
          { key: "userAgent", label: "User agent", render: (row) => row.userAgent || "-" },
        ]} emptyText="Chưa có login log." />
        <PaginationControls page={loginLogPagination.page} totalPages={loginLogPagination.totalPages} totalItems={loginLogPagination.total} pageSize={loginLogPagination.limit} onPageChange={setLoginLogPage} />
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Activity log / Audit log</h2><p>Toàn bộ thao tác hệ thống quan trọng được ghi nhận để truy vết.</p></div></div>
        <Table rows={activityLogs} columns={[
          { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
          { key: "module", label: "Module" }, { key: "action", label: "Action" },
          { key: "user", label: "Người thao tác", render: (row) => row.user?.email || "-" },
          { key: "description", label: "Mô tả" },
        ]} emptyText="Chưa có activity log." />
        <PaginationControls page={activityLogPagination.page} totalPages={activityLogPagination.totalPages} totalItems={activityLogPagination.total} pageSize={activityLogPagination.limit} onPageChange={setActivityLogPage} />
      </section>
      <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Error log</h2><p>Lỗi runtime backend được đọc theo trang để System Admin theo dõi dễ dàng hơn.</p></div></div>
        <Table rows={errorLogs} columns={[
          { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
          { key: "status", label: "HTTP" }, { key: "path", label: "Đường dẫn" },
          { key: "code", label: "Code" }, { key: "message", label: "Thông báo" },
        ]} emptyText="Chưa có error log." />
        <PaginationControls page={errorLogPagination.page} totalPages={errorLogPagination.totalPages} totalItems={errorLogPagination.total} pageSize={errorLogPagination.limit} onPageChange={setErrorLogPage} />
      </section>
    </section>
  );
}
