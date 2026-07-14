"use client";

import { PaginationControls, useClientPagination } from "@/features/workbench/components/WorkbenchPrimitives";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import { WORKFLOW_ACTIONS, workflowContext } from "./workflowConfig";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "./WorkflowCenterSection.module.css";

function ReceiptActions({ order, can, onAction }) {
  return (order.receipts || []).map((receipt) => <small key={receipt.id} className={styles.receiptLine}>{receipt.receiptCode || `GR-${receipt.id}`} · {receipt.status}<span className={styles.actions}>{receipt.status === "DRAFT" && can("goods_receipt.count") ? <button type="button" onClick={() => onAction(order.id, receipt.id, "count")}>Đã kiểm đếm</button> : null}{receipt.status === "COUNTED" && can("goods_receipt.qc") ? <button type="button" onClick={() => onAction(order.id, receipt.id, "submitQc")}>Gửi QC</button> : null}{receipt.status === "QC_PENDING" && can("goods_receipt.post") ? <button type="button" onClick={() => onAction(order.id, receipt.id, "post")}>Post kho</button> : null}</span></small>);
}

export default function WorkflowQueueTable({ domain, rows, busy, can, onOpen, onAction, onReceiptAction }) {
  const pagination = useClientPagination(rows);
  return <><div className={styles.tableWrap}><table><thead><tr><th>Mã hồ sơ</th><th>Ngữ cảnh</th><th>Trạng thái</th><th>Cập nhật</th><th className={styles.actionsHead}>Hành động hợp lệ</th></tr></thead><tbody>{pagination.pagedItems.map((row) => {
    const resolutionMatches = (action) => !action.startsWith("approve-") || action === "approve-receipt" || ({ RETURN: "approve-return", EXCHANGE: "approve-exchange", WARRANTY: "approve-repair" }[row.type] === action);
    const actions = (WORKFLOW_ACTIONS[domain]?.[row.status] || []).filter(([, , permission]) => can(permission)).filter(([action]) => resolutionMatches(action) && !["create-replacement", "rma", "ship", "settle", "receive-replacement", "reject"].includes(action));
    return <tr key={row.id}><td><strong>{row.code || `#${row.id}`}</strong>{domain === "purchaseOrders" ? <ReceiptActions order={row} can={can} onAction={onReceiptAction} /> : null}</td><td>{workflowContext(domain, row) || "—"}</td><td><span className={styles.status}>{getWorkflowStatusLabel(row.status)}</span></td><td>{new Date(row.updatedAt || row.createdAt || row.requestedAt).toLocaleString("vi-VN")}</td><td><div className={styles.actions}>{actions.map(([action, label]) => <button key={action} type="button" disabled={busy} onClick={() => onAction(row, action)}>{label}</button>)}<ViewDetailsButton label={`Xem chi tiết hồ sơ ${row.code || `#${row.id}`}`} disabled={busy} onClick={() => onOpen(row)} /></div></td></tr>;
  })}{!rows.length && !busy ? <tr><td colSpan="5" className={styles.empty}>Không có hồ sơ trong phạm vi quyền hiện tại.</td></tr> : null}</tbody></table></div><PaginationControls {...pagination} onPageChange={pagination.setPage} /></>;
}
