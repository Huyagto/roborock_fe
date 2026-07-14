"use client";
import { useEffect, useState } from "react";
import GoodsReceiptForm from "./forms/GoodsReceiptForm";
import GoodsReceiptHistory from "./forms/GoodsReceiptHistory";
import AfterSalesDecisionForm from "./forms/AfterSalesDecisionForm";
import SupplierReturnActionForm from "./forms/SupplierReturnActionForm";
import EvidenceSection from "./forms/EvidenceSection";
import WorkflowCaseSummary from "./WorkflowCaseSummary";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "./WorkflowCaseDetail.module.css";
import adminStyles from "@/shared/ui/admin/AdminSurface.module.css";

export default function WorkflowCaseDetail({ domain, row, can, onClose, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function execute(handler) { setBusy(true); setError(""); try { await handler(); await onUpdated(); } catch (cause) { setError(cause.message || "Không thể cập nhật hồ sơ."); } finally { setBusy(false); } }
  const receivable = domain === "purchaseOrders" && can("goods_receipt.create") && ["SUPPLIER_CONFIRMED", "PARTIALLY_RECEIVED", "DELAYED"].includes(row.status);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  return <div className={adminStyles.auditLogModalOverlay} onClick={() => { if (!busy) onClose(); }} role="presentation">
    <section className={adminStyles.auditLogModal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="workflow-case-detail-title">
      <div className={adminStyles.panelHeader}>
        <div><h2 id="workflow-case-detail-title">Chi tiết hồ sơ {row.code || `#${row.id}`}</h2><p>{getWorkflowStatusLabel(row.status)}</p></div>
        <button type="button" className={`${adminStyles.secondaryActionButton} ${adminStyles.modalCloseButton}`} onClick={onClose} disabled={busy} aria-label="Đóng chi tiết hồ sơ" autoFocus>×</button>
      </div>
      <div className={`${styles.detail} ${adminStyles.auditLogDetail}`}>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.meta}><span>Cập nhật: <strong>{new Date(row.updatedAt || row.createdAt || row.requestedAt).toLocaleString("vi-VN")}</strong></span></div>
        <WorkflowCaseSummary domain={domain} row={row} />
        {domain === "purchaseOrders" ? <GoodsReceiptHistory receipts={row.receipts} /> : null}
        {receivable ? <GoodsReceiptForm row={row} busy={busy} execute={execute} /> : null}
        {domain === "afterSales" ? <AfterSalesDecisionForm row={row} can={can} busy={busy} execute={execute} /> : null}
        {domain === "supplierReturns" ? <SupplierReturnActionForm row={row} can={can} busy={busy} execute={execute} /> : null}
        {["afterSales", "supplierReturns"].includes(domain) ? <EvidenceSection domain={domain} row={row} busy={busy} execute={execute} /> : null}
      </div>
    </section>
  </div>;
}
