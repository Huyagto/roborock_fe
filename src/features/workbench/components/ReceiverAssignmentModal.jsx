"use client";

import { useEffect } from "react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function ReceiverAssignmentModal({ open, title, entityInfo = [], options = [], selectedId, onSelect, onCancel, onConfirm, loading, error }) {
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);
  if (!open) return null;
  return <div className={styles.auditLogModalOverlay} role="presentation"><section className={styles.auditLogModal} role="dialog" aria-modal="true" aria-labelledby="receiver-modal-title"><div className={styles.panelHeader}><div><h2 id="receiver-modal-title">{title}</h2><p>Chỉ nhân viên kho đang hoạt động tại đúng chi nhánh nhận được hiển thị.</p></div></div><div className={styles.auditLogDetail}><div className={styles.orderDetailGrid}>{entityInfo.map((item) => <div className={styles.orderDetailBlock} key={item.label}><span>{item.label}</span><strong>{item.value || "-"}</strong></div>)}</div><label className={styles.receiverAssignmentField}><span>Nhân viên kho nhận hàng</span><select value={selectedId} onChange={(event) => onSelect(event.target.value)} disabled={loading}><option value="">Chọn nhân viên kho</option>{options.map((staff) => <option key={staff.id} value={staff.id}>{staff.fullName} · {staff.email}{staff.profiles?.[0]?.phone ? ` · ${staff.profiles[0].phone}` : ""}</option>)}</select></label>{error ? <p className={styles.errorBox} role="alert">{error}</p> : null}<div className={styles.formActions}><button type="button" onClick={onCancel} disabled={loading}>Hủy</button><button type="button" onClick={onConfirm} disabled={loading || !selectedId}>{loading ? "Đang phân công..." : "Xác nhận phân công"}</button></div></div></section></div>;
}
