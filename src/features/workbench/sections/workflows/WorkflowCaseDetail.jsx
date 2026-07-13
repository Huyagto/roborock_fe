"use client";
import { useState } from "react";
import GoodsReceiptForm from "./forms/GoodsReceiptForm";
import GoodsReceiptHistory from "./forms/GoodsReceiptHistory";
import AfterSalesDecisionForm from "./forms/AfterSalesDecisionForm";
import SupplierReturnActionForm from "./forms/SupplierReturnActionForm";
import EvidenceSection from "./forms/EvidenceSection";
import WorkflowCaseSummary from "./WorkflowCaseSummary";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "./WorkflowCaseDetail.module.css";

export default function WorkflowCaseDetail({ domain, row, can, onClose, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function execute(handler) { setBusy(true); setError(""); try { await handler(); await onUpdated(); } catch (cause) { setError(cause.message || "Không thể cập nhật hồ sơ."); } finally { setBusy(false); } }
  const receivable = domain === "purchaseOrders" && can("goods_receipt.create") && ["SUPPLIER_CONFIRMED", "PARTIALLY_RECEIVED", "DELAYED"].includes(row.status);
  return <aside className={styles.detail} aria-label={`Chi tiết ${row.code || row.id}`}>
    <header><div><h3>{row.code || `#${row.id}`}</h3><p>{getWorkflowStatusLabel(row.status)}</p></div><button type="button" onClick={onClose}>Đóng</button></header>
    {error ? <p className={styles.error} role="alert">{error}</p> : null}
    <div className={styles.meta}><span>Cập nhật: <strong>{new Date(row.updatedAt || row.createdAt || row.requestedAt).toLocaleString("vi-VN")}</strong></span></div>
    <WorkflowCaseSummary domain={domain} row={row} />
    {domain === "purchaseOrders" ? <GoodsReceiptHistory receipts={row.receipts} /> : null}
    {receivable ? <GoodsReceiptForm row={row} busy={busy} execute={execute} /> : null}
    {domain === "afterSales" ? <AfterSalesDecisionForm row={row} can={can} busy={busy} execute={execute} /> : null}
    {domain === "supplierReturns" ? <SupplierReturnActionForm row={row} can={can} busy={busy} execute={execute} /> : null}
    {["afterSales", "supplierReturns"].includes(domain) ? <EvidenceSection domain={domain} row={row} busy={busy} execute={execute} /> : null}
  </aside>;
}
