"use client";
import { useState } from "react";
import GoodsReceiptHistory from "./forms/GoodsReceiptHistory";
import AfterSalesDecisionForm from "./forms/AfterSalesDecisionForm";
import ExternalRepairActionForm from "./forms/ExternalRepairActionForm";
import SupplierReturnActionForm from "./forms/SupplierReturnActionForm";
import EvidenceSection from "./forms/EvidenceSection";
import WorkflowCaseSummary from "./WorkflowCaseSummary";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "./WorkflowCaseDetail.module.css";
import adminStyles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import Modal from "@/shared/ui/overlay/Modal";

export default function WorkflowCaseDetail({ domain, row, can, roleName, onClose, onUpdated, onSuccess }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isTechnicalRole = String(roleName || "").trim().toUpperCase() === "TECHNICAL_STAFF";
  const isTechnicalAfterSales = ["afterSales", "externalRepairs"].includes(domain) && isTechnicalRole;
  async function execute(handler, successMessage = "") { setBusy(true); setError(""); try { await handler(); await onUpdated(); if (successMessage) onSuccess?.(successMessage); } catch (cause) { setError(cause.message || "Không thể cập nhật hồ sơ."); } finally { setBusy(false); } }

  return <Modal open onClose={onClose} closeDisabled={busy} title={`Chi tiết hồ sơ ${row.code || `#${row.id}`}`} description={getWorkflowStatusLabel(row.status)} className={adminStyles.auditLogModal}>
      <div className={`${styles.detail} ${adminStyles.auditLogDetail}`}>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.meta}><span>Cập nhật: <strong>{formatDateTime(row.updatedAt || row.createdAt || row.requestedAt)}</strong></span></div>
        <WorkflowCaseSummary domain={domain} row={row} />
        {domain === "purchaseOrders" ? <GoodsReceiptHistory receipts={row.receipts} /> : null}
        {domain === "afterSales" ? <AfterSalesDecisionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {domain === "afterSales" && isTechnicalRole ? <ExternalRepairActionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {domain === "externalRepairs" ? <ExternalRepairActionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {domain === "supplierReturns" ? <SupplierReturnActionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {["afterSales", "externalRepairs", "supplierReturns"].includes(domain) && !isTechnicalAfterSales ? <EvidenceSection domain={domain === "externalRepairs" ? "afterSales" : domain} row={row} busy={busy} execute={execute} /> : null}
      </div>
  </Modal>;
}
