"use client";
import { useState } from "react";
import GoodsReceiptHistory from "./forms/GoodsReceiptHistory";
import AfterSalesDecisionForm from "./forms/AfterSalesDecisionForm";
import ExternalRepairActionForm from "./forms/ExternalRepairActionForm";
import SupplierReturnActionForm from "./forms/SupplierReturnActionForm";
import EvidenceSection from "../components/forms/EvidenceSection";
import WorkflowCaseSummary from "./WorkflowCaseSummary";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "../styles/WorkflowCaseDetail.module.css";
import adminStyles from "@/shared/ui/operations/OperationalSurface.module.css";
import Modal from "@/shared/ui/overlay/Modal";
import DeviceServiceHistory from "./DeviceServiceHistory";

export default function WorkflowCaseDetail({ domain, row, can, roleName, readOnly = false, onClose, onUpdated, onSuccess, onError }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isWarranty = domain === "afterSales";
  const isTechnicalRole = String(roleName || "").trim().toUpperCase() === "TECHNICAL_STAFF";
  const hasReceiptEvidence = (row.evidence || []).some((item) => item.type === "RECEIPT_PHOTO");
  const canRecoverMissingReceiptEvidence = ["TECH_INSPECTING", "INSPECTING"].includes(row.status) && !hasReceiptEvidence;
  const canUploadReceiptEvidence = !readOnly && domain === "afterSales" && isTechnicalRole && (["WAITING_FOR_PRODUCT", "APPROVED_FOR_RECEIPT", "SERIAL_MISMATCH", "PRODUCT_RECEIVED"].includes(row.status) || canRecoverMissingReceiptEvidence);
  const isReceivingWarranty = isWarranty && isTechnicalRole && ["WAITING_FOR_PRODUCT", "APPROVED_FOR_RECEIPT", "SERIAL_MISMATCH"].includes(row.status);
  const isInspectingWarranty = isWarranty && isTechnicalRole && ["TECH_INSPECTING", "INSPECTING"].includes(row.status);
  const isSupervisorApproval = isWarranty && String(roleName || "").trim().toUpperCase() === "STORE_SUPERVISOR" && row.status === "WAITING_REPLACEMENT_APPROVAL";
  async function execute(handler, successMessage = "") {
    setBusy(true);
    setError("");
    onError?.("");
    try {
      await handler();
      await onUpdated();
      if (successMessage) onSuccess?.(successMessage);
      return { ok: true };
    } catch (cause) {
      const message = cause.message || "Không thể cập nhật hồ sơ.";
      setError(message);
      onError?.(message);
      return { ok: false, error: message };
    } finally {
      setBusy(false);
    }
  }

  return <Modal
    open
    onClose={onClose}
    closeOnBackdrop={false}
    closeDisabled={busy}
    title={isReceivingWarranty ? `Tiếp nhận sản phẩm · ${row.code || `#${row.id}`}` : `Chi tiết hồ sơ ${row.code || `#${row.id}`}`}
    description={getWorkflowStatusLabel(row.status)}
    className={`${adminStyles.auditLogModal} ${isWarranty ? styles.warrantyModal : ""}`}
    bodyClassName={isWarranty ? styles.warrantyModalBody : ""}
    footer={<button type="button" className={styles.modalFooterButton} onClick={onClose} disabled={busy}>Đóng</button>}
  >
      <div className={`${styles.detail} ${adminStyles.auditLogDetail} ${isWarranty ? styles.warrantyDetail : ""} ${isReceivingWarranty ? styles.receivingDetail : ""} ${isInspectingWarranty ? styles.inspectionDetail : ""} ${isSupervisorApproval ? styles.supervisorApprovalDetail : ""}`}>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <div className={styles.meta}><span>Cập nhật: <strong>{formatDateTime(row.updatedAt || row.createdAt || row.requestedAt)}</strong></span></div>
        <WorkflowCaseSummary domain={domain} row={row} />
        {(domain === "afterSales" || domain === "externalRepairs") && !isReceivingWarranty && !isInspectingWarranty && !isSupervisorApproval ? <DeviceServiceHistory productSerial={row.productSerial} /> : null}
        {domain === "purchaseOrders" ? <GoodsReceiptHistory receipts={row.receipts} /> : null}
        {!readOnly && domain === "afterSales" ? <AfterSalesDecisionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {!readOnly && domain === "afterSales" && isTechnicalRole ? <ExternalRepairActionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {!readOnly && domain === "externalRepairs" ? <ExternalRepairActionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {!readOnly && domain === "supplierReturns" ? <SupplierReturnActionForm row={row} can={can} roleName={roleName} busy={busy} execute={execute} /> : null}
        {["afterSales", "externalRepairs"].includes(domain) ? <EvidenceSection domain={domain === "externalRepairs" ? "afterSales" : domain} row={row} busy={busy} execute={execute} canUpload={canUploadReceiptEvidence} /> : null}
      </div>
  </Modal>;
}
