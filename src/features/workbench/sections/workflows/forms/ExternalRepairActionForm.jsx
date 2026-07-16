"use client";

import { useState } from "react";
import RejectReasonModal from "@/features/workbench/components/RejectReasonModal";
import { workflowApi } from "@/features/workbench/api/workflowApi";
import { formatNumber } from "@/shared/lib/formatters";
import styles from "../WorkflowCaseDetail.module.css";

const DECISION_CONFIG = {
  STORE_SUPERVISOR: { stage: "supervisor", statuses: ["WAITING_SUPERVISOR_REPAIR_APPROVAL", "SUPERVISOR_REPAIR_REVIEW_REQUIRED"], permission: "warranty.replacement_approve", approveLabel: "Gửi lên Operations" },
  OPERATIONS_MANAGER: { stage: "operations", statuses: ["WAITING_OPERATIONS_REPAIR_APPROVAL", "OPERATIONS_REPAIR_REVIEW_REQUIRED"], permission: "warranty.replacement_approve", approveLabel: "Gửi lên BOD" },
  BOD: { stage: "bod", statuses: ["WAITING_BOD_REPAIR_APPROVAL"], permission: "after_sales.approve", approveLabel: "Phê duyệt gửi sửa ngoài" },
};

export default function ExternalRepairActionForm({ row, can, roleName, busy, execute }) {
  const role = String(roleName || "").trim().toUpperCase();
  const record = row.externalRepair || {};
  const [consent, setConsent] = useState(Boolean(record.customerRepairConsent));
  const [outOfWarrantyReason, setOutOfWarrantyReason] = useState(record.outOfWarrantyReason || "");
  const [note, setNote] = useState(record.requestNote || "");
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [sentDate, setSentDate] = useState("");
  const [repairResult, setRepairResult] = useState(record.externalRepairResult || "");
  const [actualRepairCost, setActualRepairCost] = useState(record.actualRepairCost || "");
  const [returnedDate, setReturnedDate] = useState("");
  const decision = DECISION_CONFIG[role];
  const canDecide = decision?.statuses.includes(row.status) && can(decision.permission);
  const technicalCanCreate = role === "TECHNICAL_STAFF" && ["READY_TO_RETURN", "TECHNICAL_REPAIR_REVIEW_REQUIRED"].includes(row.status);

  const decisionInfo = [
    { label: "Hồ sơ", value: row.code || `#${row.id}` },
    { label: "Khách hàng", value: row.customer?.fullName },
    { label: "Sản phẩm", value: row.product?.name },
  ];

  function submitDecision(approved, reason) {
    return execute(
      () => workflowApi.decideExternalRepair(row.id, decision.stage, { approved, reason }),
      approved ? `Đã phê duyệt yêu cầu sửa ngoài bảo hành ${row.code}.` : `Đã từ chối yêu cầu sửa ngoài bảo hành ${row.code}.`,
    );
  }

  if (role === "TECHNICAL_STAFF" && !record.id && !technicalCanCreate) return null;

  return <section>
    <h4>Sửa chữa ngoài bảo hành</h4>
    {record.id ? <div className={styles.meta}>
      <span>Khách đồng ý sửa có phí: <strong>{record.customerRepairConsent ? "Có" : "Không"}</strong></span>
      {role !== "TECHNICAL_STAFF" ? <span>Chi phí dự kiến: <strong>{record.estimatedRepairCost != null ? formatNumber(record.estimatedRepairCost) : "Chưa có"}</strong></span> : null}
      <span>Nhà cung cấp sản phẩm: <strong>{record.externalRepairUnitName || "Chưa xác định"}</strong></span>
    </div> : null}

    {technicalCanCreate && can("warranty.inspect") ? <>
      <label className={styles.confirmation}><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>Khách đã đồng ý sửa chữa có phí</span></label>
      <label>Lý do ngoài bảo hành<textarea value={outOfWarrantyReason} onChange={(event) => setOutOfWarrantyReason(event.target.value)} /></label>
      <label>Ghi chú<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !consent || outOfWarrantyReason.trim().length < 3} onClick={() => execute(() => workflowApi.requestExternalRepair(row.id, { customerRepairConsent: true, outOfWarrantyReason, note: note || undefined }), `Đã gửi yêu cầu sửa ngoài bảo hành ${row.code} đến Supervisor.`)}>Gửi Supervisor duyệt</button></div>
    </> : null}

    {canDecide ? <>
      <label>Ghi chú thẩm định<textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Nhập căn cứ phê duyệt" /></label>
      <div className={styles.actions}>
        <button type="button" disabled={busy || note.trim().length < 3} onClick={() => submitDecision(true, note.trim())}>{decision.approveLabel}</button>
        <button type="button" disabled={busy} onClick={() => { setRejectReason(""); setRejecting(true); }}>Từ chối</button>
      </div>
      <RejectReasonModal open={rejecting} title={`Từ chối ${row.code}`} description="Chỉ gọi API sau khi xác nhận lý do từ chối." entityInfo={decisionInfo} reason={rejectReason} onReasonChange={setRejectReason} onCancel={() => !busy && setRejecting(false)} onConfirm={async () => { await submitDecision(false, rejectReason.trim()); setRejecting(false); }} loading={busy} />
    </> : null}

    {role === "TECHNICAL_STAFF" && ["WAITING_TECH_HANDOVER_TO_WAREHOUSE", "WAITING_WAREHOUSE_EXTERNAL_SEND"].includes(row.status) && !record.technicalHandedOverAt && can("warranty.inspect") ? <>
      <label>Ghi chú bàn giao cho Warehouse<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy} onClick={() => execute(() => workflowApi.handoverExternalRepairToWarehouse(row.id, { note: note || undefined }), `Đã bàn giao robot của ${row.code} cho Warehouse.`)}>Xác nhận bàn giao robot cho Warehouse</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_WAREHOUSE_EXTERNAL_RECEIPT" && can("warranty.supplier_dispatch") ? <>
      <label>Ghi chú nhận robot<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy} onClick={() => execute(() => workflowApi.receiveExternalRepairAtWarehouse(row.id, { note: note || undefined }), `Đã xác nhận Warehouse nhận robot của ${row.code}.`)}>Xác nhận đã nhận robot từ Technical</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_WAREHOUSE_EXTERNAL_SEND" && can("warranty.supplier_dispatch") ? <>
      <label>Nhà cung cấp của sản phẩm<input value={record.externalRepairUnitName || "Chưa xác định được nhà cung cấp"} disabled /></label>
      <label>Ngày gửi<input type="datetime-local" value={sentDate} onChange={(event) => setSentDate(event.target.value)} /></label>
      <label>Ghi chú bàn giao<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !record.supplierId} onClick={() => execute(() => workflowApi.sendExternalRepair(row.id, { sentExternalAt: sentDate ? new Date(sentDate).toISOString() : undefined, note: note || undefined }), `Đã xác nhận gửi robot của ${row.code} đến nhà cung cấp.`)}>Xác nhận gửi robot đến nhà cung cấp</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_EXTERNAL_REPAIR" && can("warranty.supplier_dispatch") ? <>
      <label>Ngày nhận lại<input type="datetime-local" value={returnedDate} onChange={(event) => setReturnedDate(event.target.value)} /></label>
      <label>Kết quả sửa chữa<textarea value={repairResult} onChange={(event) => setRepairResult(event.target.value)} /></label>
      <label>Chi phí thực tế<input type="number" min="0" value={actualRepairCost} onChange={(event) => setActualRepairCost(event.target.value)} /></label>
      <label>Ghi chú<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || repairResult.trim().length < 3} onClick={() => execute(() => workflowApi.returnExternalRepair(row.id, { returnedFromExternalAt: returnedDate ? new Date(returnedDate).toISOString() : undefined, externalRepairResult: repairResult, actualRepairCost: actualRepairCost === "" ? undefined : Number(actualRepairCost), note: note || undefined }), `Đã xác nhận robot của ${row.code} sửa xong và chờ khách nhận.`)}>Xác nhận đã nhận robot sửa xong</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_CUSTOMER_PICKUP" && can("warranty.supplier_dispatch") ? <>
      <label>Ghi chú bàn giao<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy} onClick={() => execute(() => workflowApi.deliverExternalRepair(row.id, { note: note || undefined }), `Đã bàn giao robot của ${row.code} cho khách.`)}>Xác nhận đã bàn giao cho khách</button></div>
    </> : null}
  </section>;
}
