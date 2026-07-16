"use client";

import { useEffect, useRef } from "react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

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

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) onCancel();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    textareaRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [loading, onCancel, open]);

  if (!open) return null;
  const trimmedReason = reason.trim();

  return (
    <div className={styles.auditLogModalOverlay} role="presentation">
      <section className={styles.auditLogModal} role="dialog" aria-modal="true" aria-labelledby="reject-modal-title">
        <div className={styles.panelHeader}>
          <div><h2 id="reject-modal-title">{title}</h2><p>{description}</p></div>
        </div>
        <div className={styles.auditLogDetail}>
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
        </div>
      </section>
    </div>
  );
}
