import { formatDateTime } from "../../logic/access-management-page/accessManagementModel";
import styles from "../../styles/access-management-page/AccessManagementPage.module.css";

export default function AccessAuditView({ auditLogs, auditModules, auditPagination, auditQuery, loading, setAuditQuery }) {
  return (
<section className={styles.auditLayout}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Bộ lọc nhật ký</h2>
                <p className={styles.panelSubtext}>Lọc theo nhóm chức năng, hành động hoặc nội dung mô tả.</p>
              </div>
            </div>
            <div className={styles.auditFilters}>
              <label>
                Search
                <input
                  value={auditQuery.search}
                  onChange={(event) => setAuditQuery((current) => ({ ...current, page: 1, search: event.target.value }))}
                  placeholder="Tìm mô tả, nhóm chức năng, hành động hoặc email..."
                />
              </label>
              <label>
                Module
                <select
                  value={auditQuery.module}
                  onChange={(event) => setAuditQuery((current) => ({ ...current, page: 1, module: event.target.value }))}
                >
                  <option value="">Tất cả nhóm chức năng</option>
                  {auditModules.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Action
                <input
                  value={auditQuery.action}
                  onChange={(event) => setAuditQuery((current) => ({ ...current, page: 1, action: event.target.value }))}
                  placeholder="Ví dụ: product.update"
                />
              </label>
            </div>
          </div>

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Nhật ký hệ thống</h2>
                <p className={styles.panelSubtext}>{auditPagination.total || 0} bản ghi</p>
              </div>
              <div className={styles.pagination}>
                <button
                  type="button"
                  className={styles.ghostButton}
                  disabled={loading || Number(auditPagination.page || 1) <= 1}
                  onClick={() =>
                    setAuditQuery((current) => ({ ...current, page: Math.max(1, Number(auditPagination.page || 1) - 1) }))
                  }
                >
                  Trước
                </button>
                <span>
                  Trang {auditPagination.page || 1}/{auditPagination.totalPages || 1}
                </span>
                <button
                  type="button"
                  className={styles.ghostButton}
                  disabled={loading || Number(auditPagination.page || 1) >= Number(auditPagination.totalPages || 1)}
                  onClick={() =>
                    setAuditQuery((current) => ({
                      ...current,
                      page: Math.min(Number(auditPagination.totalPages || 1), Number(auditPagination.page || 1) + 1),
                    }))
                  }
                >
                  Sau
                </button>
              </div>
            </div>

            <div className={styles.auditList}>
              {auditLogs.map((log) => (
                <article key={log.id} className={styles.auditItem}>
                  <div className={styles.auditTopRow}>
                    <div className={styles.auditBadges}>
                      <span className={styles.auditBadge}>{log.module}</span>
                      <span className={styles.auditBadgeMuted}>{log.action}</span>
                    </div>
                    <time>{formatDateTime(log.createdAt)}</time>
                  </div>
                  <strong className={styles.auditTitle}>{log.description || "Sự kiện hệ thống"}</strong>
                  <div className={styles.auditMeta}>
                    <span>{log.user?.fullName || "Unknown user"}</span>
                    <span>{log.user?.email || "-"}</span>
                    <span>{log.ipAddress || "-"}</span>
                  </div>
                  <details className={styles.auditDetails}>
                    <summary>Xem dữ liệu thay đổi</summary>
                    <div className={styles.auditJsonGrid}>
                      <div>
                        <span>Old value</span>
                        <pre>{JSON.stringify(log.oldValue, null, 2) || "null"}</pre>
                      </div>
                      <div>
                        <span>New value</span>
                        <pre>{JSON.stringify(log.newValue, null, 2) || "null"}</pre>
                      </div>
                    </div>
                  </details>
                </article>
              ))}

              {!auditLogs.length && (
                <div className={styles.emptyRow}>{loading ? "Đang tải audit log..." : "Chưa có audit log phù hợp."}</div>
              )}
            </div>
          </div>
        </section>
  );
}
