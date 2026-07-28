import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { PaginationControls } from "@/shared/ui/admin/AdminDataTable";
import {
  formatAuditPrimitive,
  getAuditActionLabel,
  getAuditChanges,
  getAuditDescriptionLabel,
  getAuditModuleLabel,
} from "../logic/model/auditLogModel";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

function AuditDetails({ auditLog, dateTime, onClose }) {
  const changes = useMemo(
    () => getAuditChanges(auditLog.oldValue, auditLog.newValue),
    [auditLog.newValue, auditLog.oldValue],
  );

  return (
    <div className={styles.auditLogModalOverlay} onClick={onClose}>
      <section className={styles.auditLogModal} onClick={(event) => event.stopPropagation()}>
        <div className={styles.panelHeader}>
          <div><h2>Chi tiết nhật ký</h2><p>Thông tin đầy đủ của bản ghi đang được chọn.</p></div>
          <button type="button" className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`} onClick={onClose}>×</button>
        </div>

        <div className={styles.auditLogDetail}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}><span>Phân hệ</span><strong>{getAuditModuleLabel(auditLog.module)}</strong><p>{getAuditActionLabel(auditLog.action, auditLog.module)}</p></div>
            <div className={styles.orderDetailBlock}><span>Người thao tác</span><strong>{auditLog.user?.fullName || auditLog.user?.email || "-"}</strong><p>{auditLog.user?.email || "-"}</p></div>
            <div className={styles.orderDetailBlock}><span>Thời gian</span><strong>{dateTime(auditLog.createdAt)}</strong><p>ID: #{auditLog.id}</p></div>
          </div>
          <div className={styles.auditLogDetailBlock}><span>Mô tả</span><p>{getAuditDescriptionLabel(auditLog)}</p></div>
          <div className={styles.auditLogDetailBlock}>
            <span>Thay đổi</span>
            {changes.length ? (
              <div className={styles.auditChangeList}>
                {changes.map((change) => (
                  <div key={change.key} className={styles.auditChangeRow}>
                    <strong>{change.label}</strong>
                    <div><span>Cũ</span><p>{formatAuditPrimitive(change.oldValue, change.key)}</p></div>
                    <div><span>Mới</span><p>{formatAuditPrimitive(change.newValue, change.key)}</p></div>
                  </div>
                ))}
              </div>
            ) : <div className={styles.emptyBox}>Không có trường dữ liệu đơn giản nào thay đổi.</div>}
          </div>
          <details className={styles.auditRawDetails}>
            <summary>Xem dữ liệu kỹ thuật gốc</summary>
            <div className={styles.auditRawGrid}>
              <div className={styles.auditLogDetailBlock}><span>Giá trị cũ</span><pre className={styles.auditLogCode}>{auditLog.oldValue ? JSON.stringify(auditLog.oldValue, null, 2) : "Không có"}</pre></div>
              <div className={styles.auditLogDetailBlock}><span>Giá trị mới</span><pre className={styles.auditLogCode}>{auditLog.newValue ? JSON.stringify(auditLog.newValue, null, 2) : "Không có"}</pre></div>
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}

export default function AuditLogSection({ auditLogs, pagination, onPageChange, dateTime }) {
  const [selectedAuditId, setSelectedAuditId] = useState("");
  const selectedAuditLog = auditLogs.find((item) => String(item.id) === selectedAuditId) || null;

  return (
    <>
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}><div><h2>Nhật ký hệ thống</h2><p>Chọn một dòng để xem chi tiết thay đổi.</p></div></div>
          <div className={styles.auditLogList}>
            {auditLogs.map((item) => (
              <button key={item.id} type="button" className={`${styles.auditLogRow} ${String(selectedAuditLog?.id) === String(item.id) ? styles.auditLogRowActive : ""}`} onClick={() => setSelectedAuditId(String(item.id))} aria-label={`Xem chi tiết nhật ký #${item.id}`} title="Xem chi tiết">
                <div className={styles.auditLogRowTop}><strong>{getAuditModuleLabel(item.module)}</strong><span>{getAuditActionLabel(item.action, item.module)}</span></div>
                <p>{getAuditDescriptionLabel(item)}</p>
                <div className={styles.ticketMeta}><span>{item.user?.email || "-"}</span><span>{dateTime(item.createdAt)}</span></div>
                <div className={styles.ticketActions}><span className={styles.secondaryActionButton} aria-hidden="true"><Eye size={14} strokeWidth={2} /></span></div>
              </button>
            ))}
            {!auditLogs.length ? <div className={styles.emptyBox}>Chưa có nhật ký hệ thống.</div> : null}
          </div>
          <PaginationControls page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.total} pageSize={pagination.limit} onPageChange={onPageChange} />
        </section>
      </section>
      {selectedAuditLog ? <AuditDetails auditLog={selectedAuditLog} dateTime={dateTime} onClose={() => setSelectedAuditId("")} /> : null}
    </>
  );
}
