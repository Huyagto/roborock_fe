"use client";

import { useState } from "react";
import { PaginationControls, useClientPagination } from "@/features/workbench/components/WorkbenchPrimitives";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import { WORKFLOW_ACTIONS, workflowContext, workflowProduct } from "./workflowConfig";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "./WorkflowCenterSection.module.css";

function ReceiptActions({ order, can, roleName, onAction }) {
  const [rejectingId, setRejectingId] = useState("");
  const [reason, setReason] = useState("");
  const isWarehouse = String(roleName || "").trim().toUpperCase() === "WAREHOUSE_STAFF";
  return (order.receipts || []).map((receipt) => (
    <small key={receipt.id} className={styles.receiptLine}>
      {receipt.receiptCode || `GR-${receipt.id}`} · {receipt.status === "DRAFT" ? "Chờ Warehouse xác nhận" : getWorkflowStatusLabel(receipt.status)}
      <span className={styles.actions}>
        {receipt.status === "DRAFT" && isWarehouse && can("goods_receipt.post") ? <button type="button" onClick={() => onAction(order.id, receipt.id, "accept")}>Xác nhận nhập kho</button> : null}
        {receipt.status === "DRAFT" && isWarehouse && can("goods_receipt.post") ? <button type="button" onClick={() => { setRejectingId(String(receipt.id)); setReason(""); }}>Từ chối</button> : null}
        {receipt.status === "COUNTED" && isWarehouse && can("goods_receipt.qc") ? <button type="button" onClick={() => onAction(order.id, receipt.id, "submitQc")}>Gửi QC (phiếu cũ)</button> : null}
        {receipt.status === "QC_PENDING" && isWarehouse && can("goods_receipt.post") ? <button type="button" onClick={() => onAction(order.id, receipt.id, "post")}>Xác nhận nhập kho</button> : null}
      </span>
      {rejectingId === String(receipt.id) ? (
        <span className={styles.actions}>
          <textarea aria-label="Lý do từ chối" placeholder="Nhập lý do từ chối" value={reason} onChange={(event) => setReason(event.target.value)} />
          <button type="button" disabled={reason.trim().length < 3} onClick={() => onAction(order.id, receipt.id, "reject", { reason: reason.trim() })}>Xác nhận từ chối</button>
          <button type="button" onClick={() => setRejectingId("")}>Hủy</button>
        </span>
      ) : null}
    </small>
  ));
}

export default function WorkflowQueueTable({ domain, rows, busy, can, roleName, onOpen, onAction, onReceiptAction }) {
  const pagination = useClientPagination(rows);
  const isAfterSales = domain === "afterSales";
  return <><div className={styles.tableWrap}><table><thead><tr><th>Mã hồ sơ</th>{isAfterSales ? <><th>Sản phẩm</th><th>Mô tả lỗi</th></> : <th>Ngữ cảnh</th>}<th>Trạng thái</th><th>Cập nhật</th><th className={styles.actionsHead}>Hành động hợp lệ</th></tr></thead><tbody>{pagination.pagedItems.map((row) => {
    const resolutionMatches = (action) => !action.startsWith("approve-") || action === "approve-receipt" || ({ RETURN: "approve-return", EXCHANGE: "approve-exchange", WARRANTY: "approve-repair" }[row.type] === action);
    const normalizedRole = String(roleName || "").trim().toUpperCase();
    const detailOnlyActions = domain === "afterSales"
      ? ["create-replacement", "reject"]
      : domain === "supplierReturns" ? ["rma", "ship", "settle", "receive-replacement"] : [];
    const actions = (WORKFLOW_ACTIONS[domain]?.[row.status] || [])
      .filter(([, , permission, roles]) => can(permission) && (!roles?.length || roles.includes(normalizedRole)))
      .filter(([action]) => resolutionMatches(action) && !detailOnlyActions.includes(action))
      .filter(([action]) => !(domain === "afterSales" && row.type === "WARRANTY" && normalizedRole === "TECHNICAL_STAFF" && action === "inspect"));
    const technicalDetailAction = domain === "afterSales" && row.type === "WARRANTY" && normalizedRole === "TECHNICAL_STAFF"
      ? (["WAITING_FOR_PRODUCT", "APPROVED_FOR_RECEIPT", "SERIAL_MISMATCH"].includes(row.status) && can("warranty.inspect")
          ? "Tiếp nhận sản phẩm"
          : row.status === "PRODUCT_RECEIVED" && can("warranty.inspect")
            ? "Bắt đầu kiểm tra"
            : ["TECH_INSPECTING", "INSPECTING"].includes(row.status) && can("warranty.inspect")
            ? "Tiếp tục kiểm tra"
            : null)
      : null;
    const product = workflowProduct(row);
    return <tr key={row.id}><td><strong>{row.code || `#${row.id}`}</strong>{domain === "purchaseOrders" ? <ReceiptActions order={row} can={can} roleName={roleName} onAction={onReceiptAction} /> : null}</td>{isAfterSales ? <><td><strong>{product.name}</strong>{product.identifier ? <small className={styles.productIdentifier}>{product.identifier}</small> : null}{row.faultyProduct ? <small className={styles.productIdentifier}>{row.faultyProduct.status === "PENDING" ? "Chờ Warehouse nhận hàng lỗi" : "Warehouse đã nhận hàng lỗi"}</small> : null}</td><td>{row.reason || row.note || "—"}</td></> : <td>{workflowContext(domain, row) || "—"}</td>}<td><span className={styles.status}>{getWorkflowStatusLabel(row.status)}</span></td><td>{new Date(row.updatedAt || row.createdAt || row.requestedAt).toLocaleString("vi-VN")}</td><td><div className={styles.actions}>{technicalDetailAction ? <button type="button" disabled={busy} onClick={() => onOpen(row)}>{technicalDetailAction}</button> : null}{actions.map(([action, label]) => <button key={action} type="button" disabled={busy} onClick={() => onAction(row, action)}>{label}</button>)}<ViewDetailsButton label={`Xem chi tiết hồ sơ ${row.code || `#${row.id}`}`} disabled={busy} onClick={() => onOpen(row)} /></div></td></tr>;
  })}{!rows.length && !busy ? <tr><td colSpan={isAfterSales ? 6 : 5} className={styles.empty}>Không có hồ sơ trong phạm vi quyền hiện tại.</td></tr> : null}</tbody></table></div><PaginationControls {...pagination} onPageChange={pagination.setPage} /></>;
}
