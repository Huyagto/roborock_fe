"use client";

import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

export default function ReceiverAssignmentModal({ open, title, entityInfo = [], options = [], selectedId, onSelect, onCancel, onConfirm, loading, error }) {
  if (!open) return null;
  return <Modal open={open} onClose={onCancel} closeDisabled={loading} title={title} description="Chỉ nhân viên kho đang hoạt động tại đúng chi nhánh nhận được hiển thị." className={styles.auditLogModal} bodyClassName={styles.auditLogDetail}><div className={styles.orderDetailGrid}>{entityInfo.map((item) => <div className={styles.orderDetailBlock} key={item.label}><span>{item.label}</span><strong>{item.value || "-"}</strong></div>)}</div><label className={styles.receiverAssignmentField}><span>Nhân viên kho nhận hàng</span><select value={selectedId} onChange={(event) => onSelect(event.target.value)} disabled={loading}><option value="">Chọn nhân viên kho</option>{options.map((staff) => <option key={staff.id} value={staff.id}>{staff.fullName} · {staff.email}{staff.profiles?.[0]?.phone ? ` · ${staff.profiles[0].phone}` : ""}</option>)}</select></label>{error ? <p className={styles.errorBox} role="alert">{error}</p> : null}<div className={styles.formActions}><button type="button" onClick={onCancel} disabled={loading}>Hủy</button><button type="button" onClick={onConfirm} disabled={loading || !selectedId}>{loading ? "Đang phân công..." : "Xác nhận phân công"}</button></div></Modal>;
}
