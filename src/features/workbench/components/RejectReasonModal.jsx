"use client";

import { useRef } from "react";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

export default function RejectReasonModal({
  open,
  title = "Xác nhận từ chối",
  description,
  entityInfo = [],
  reason,
  onReasonChange,
  onCancel,
  onConfirm,
  loading = false,
  error = "",
  reasonLabel = "Lý do từ chối",
  confirmLabel = "Xác nhận từ chối",
  extraContent = null,
}) {
  const textareaRef = useRef(null);

  if (!open) return null;
  const trimmedReason = reason.trim();

  return (
    <Modal open={open} onClose={onCancel} closeDisabled={loading} title={title} description={description} initialFocusRef={textareaRef} className={styles.auditLogModal} bodyClassName={styles.auditLogDetail}>
          <div className={styles.orderDetailGrid}>
            {entityInfo.map((item) => <div className={styles.orderDetailBlock} key={item.label}><span>{item.label}</span><strong>{item.value || "-"}</strong></div>)}
          </div>
          {extraContent}
          <label className={styles.rejectReasonField}>
            <span>{reasonLabel}:</span>
            <textarea ref={textareaRef} value={reason} onChange={(event) => onReasonChange(event.target.value)} disabled={loading} aria-invalid={!trimmedReason} />
          </label>
          {!trimmedReason ? <p className={styles.errorBox} role="alert">Lý do từ chối là bắt buộc và không được chỉ chứa khoảng trắng.</p> : null}
          {error ? <p className={styles.errorBox} role="alert">{error}</p> : null}
          <div className={styles.formActions}>
            <button type="button" onClick={onCancel} disabled={loading}>Hủy</button>
            <button type="button" onClick={onConfirm} disabled={loading || !trimmedReason}>{loading ? "Đang xử lý..." : confirmLabel}</button>
          </div>
    </Modal>
  );
}
