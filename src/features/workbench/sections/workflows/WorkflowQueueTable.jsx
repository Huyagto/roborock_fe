"use client";

import { useState } from "react";
import { PaginationControls, useClientPagination } from "@/shared/ui/admin/AdminDataTable";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import RejectReasonModal from "@/features/workbench/components/RejectReasonModal";
import ReceiverAssignmentModal from "@/features/workbench/components/ReceiverAssignmentModal";
import { workflowApi } from "@/features/workbench/api/workflowApi";
import { WORKFLOW_ACTIONS, workflowContext, workflowProduct } from "./workflowConfig";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "./WorkflowCenterSection.module.css";

function ReceiptActions({ order, can, roleName, onAction, onRefresh, busy }) {
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [assigning, setAssigning] = useState(null);
  const [options, setOptions] = useState([]);
  const [staffId, setStaffId] = useState("");
  const role = String(roleName || "").trim().toUpperCase();
  const receipts = (order.receipts || []).filter((receipt) => receipt?.id);
  const info = (receipt) => [{ label: "Phiếu nhận", value: receipt?.receiptCode || `#${receipt?.id || "-"}` }, { label: "Nhà cung cấp", value: order.supplier?.name }, { label: "Chi nhánh nhận", value: order.warehouse?.branch?.name }];
  async function rejectReceipt() { if (!rejecting?.id) return; const result = await onAction(order.id, rejecting.id, "reject", { reason: reason.trim() }); if (!result?.ok) { setError(result?.error || "Không thể từ chối phiếu nhận."); return; } setRejecting(null); }
  async function openAssignment(receipt) { if (!receipt?.id) return; setAssigning(receipt); setStaffId(String(receipt.assignedWarehouseStaff?.id || "")); setError(""); try { setOptions(await workflowApi.listReceiptReceiverOptions(order.id, receipt.id)); } catch (cause) { setError(cause.message); } }
  async function assign() { if (!assigning?.id) return; try { await workflowApi.assignReceiptReceiver(order.id, assigning.id, { warehouseStaffId: Number(staffId) }); await onRefresh(); setAssigning(null); } catch (cause) { setError(cause.message); } }
  return <>{receipts.map((receipt) => <small key={receipt.id} className={styles.receiptLine}>{receipt.receiptCode || `GR-${receipt.id}`} · {getWorkflowStatusLabel(receipt.status)}{receipt.assignedWarehouseStaff ? ` · ${receipt.assignedWarehouseStaff.fullName}` : " · Chưa phân công"}<span className={styles.actions}>{receipt.status === "DRAFT" && role === "WAREHOUSE_STAFF" && can("goods_receipt.post") ? <><button type="button" disabled={busy} onClick={() => onAction(order.id, receipt.id, "accept")}>Xác nhận nhập kho</button><button type="button" disabled={busy} onClick={() => { setRejecting(receipt); setReason(""); setError(""); }}>Từ chối</button></> : null}{receipt.status === "COUNTED" && role === "WAREHOUSE_STAFF" && can("goods_receipt.qc") ? <button type="button" disabled={busy} onClick={() => onAction(order.id, receipt.id, "submitQc")}>Gửi QC</button> : null}{receipt.status === "QC_PENDING" && role === "WAREHOUSE_STAFF" && can("goods_receipt.post") ? <button type="button" disabled={busy} onClick={() => onAction(order.id, receipt.id, "post")}>Xác nhận nhập kho</button> : null}{["DRAFT", "COUNTED"].includes(receipt.status) && role === "STORE_SUPERVISOR" && can("workflow.approve") ? <button type="button" disabled={busy} onClick={() => openAssignment(receipt)}>{receipt.assignedWarehouseStaff ? "Đổi người nhận" : "Phân công nhận hàng"}</button> : null}</span></small>)}<RejectReasonModal open={Boolean(rejecting)} title={`Từ chối phiếu nhận ${rejecting?.receiptCode || ""}`} description="API chỉ được gọi sau khi xác nhận lý do." entityInfo={info(rejecting)} reason={reason} onReasonChange={setReason} onCancel={() => !busy && setRejecting(null)} onConfirm={rejectReceipt} loading={busy} error={error} /><ReceiverAssignmentModal open={Boolean(assigning)} title={`Phân công ${assigning?.receiptCode || "phiếu nhận"}`} entityInfo={info(assigning)} options={options} selectedId={staffId} onSelect={setStaffId} onCancel={() => !busy && setAssigning(null)} onConfirm={assign} loading={busy} error={error} /></>;
}

export default function WorkflowQueueTable({ domain, rows, busy, can, roleName, onOpen, onAction, onReceiptAction, onRefresh }) {
  const pagination = useClientPagination(rows);
  const isAfterSales = ["afterSales", "externalRepairs"].includes(domain);
  return <><div className={styles.tableWrap}><table><thead><tr><th>Mã hồ sơ</th>{isAfterSales ? <><th>Sản phẩm</th><th>Mô tả lỗi</th></> : <th>Ngữ cảnh</th>}<th>Trạng thái</th><th>Cập nhật</th><th className={styles.actionsHead}>Hành động hợp lệ</th></tr></thead><tbody>{pagination.pagedItems.map((row) => {
    const normalizedRole = String(roleName || "").trim().toUpperCase();
    const resolutionMatches = (action) => !action.startsWith("approve-") || action === "approve-receipt" || ({ RETURN: "approve-return", EXCHANGE: "approve-exchange", WARRANTY: "approve-repair" }[row.type] === action);
    const detailOnlyActions = domain === "afterSales" ? ["create-replacement", "reject"] : domain === "supplierReturns" ? ["rma", "ship", "settle", "receive-replacement"] : [];
    const actions = (WORKFLOW_ACTIONS[domain]?.[row.status] || []).filter(([, , permission, roles]) => can(permission) && (!roles?.length || roles.includes(normalizedRole))).filter(([action]) => resolutionMatches(action) && !detailOnlyActions.includes(action)).filter(([action]) => !(domain === "afterSales" && row.type === "WARRANTY" && normalizedRole === "TECHNICAL_STAFF" && action === "inspect"));
    const technicalDetailAction = domain === "afterSales" && row.type === "WARRANTY" && normalizedRole === "TECHNICAL_STAFF" ? (["WAITING_FOR_PRODUCT", "APPROVED_FOR_RECEIPT", "SERIAL_MISMATCH"].includes(row.status) && can("warranty.inspect") ? "Tiếp nhận sản phẩm" : row.status === "PRODUCT_RECEIVED" && can("warranty.inspect") ? "Bắt đầu kiểm tra" : ["TECH_INSPECTING", "INSPECTING"].includes(row.status) && can("warranty.inspect") ? "Tiếp tục kiểm tra" : null) : null;
    const product = workflowProduct(row);
    return <tr key={row.id}><td><strong>{row.code || `#${row.id}`}</strong>{row.policySnapshot?.source === "TECHNICAL_WALK_IN" ? <small className={styles.walkInBadge}>Tiếp nhận tại chi nhánh</small> : null}{domain === "purchaseOrders" ? <ReceiptActions order={row} can={can} roleName={roleName} onAction={onReceiptAction} onRefresh={onRefresh} busy={busy} /> : null}</td>{isAfterSales ? <><td><strong>{product.name}</strong>{product.identifier ? <small className={styles.productIdentifier}>{product.identifier}</small> : null}</td><td>{row.reason || row.note || "—"}</td></> : <td>{workflowContext(domain, row) || "—"}</td>}<td><span className={styles.status}>{getWorkflowStatusLabel(row.status)}</span></td><td>{formatDateTime(row.updatedAt || row.createdAt || row.requestedAt)}</td><td><div className={styles.actions}>{technicalDetailAction ? <button type="button" disabled={busy} onClick={() => onOpen(row)}>{technicalDetailAction}</button> : null}{actions.map(([action, label]) => <button key={action} type="button" disabled={busy} onClick={() => onAction(row, action)}>{label}</button>)}<ViewDetailsButton label={`Xem chi tiết hồ sơ ${row.code || `#${row.id}`}`} disabled={busy} onClick={() => onOpen(row)} /></div></td></tr>;
  })}{!rows.length && !busy ? <tr><td colSpan={isAfterSales ? 6 : 5} className={styles.empty}>Không có hồ sơ trong phạm vi quyền hiện tại.</td></tr> : null}</tbody></table></div><PaginationControls {...pagination} onPageChange={pagination.setPage} /></>;
}
