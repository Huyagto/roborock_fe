"use client";

import { useState } from "react";
import RejectReasonModal from "@/shared/ui/operations/RejectReasonModal";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { formatNumber } from "@/shared/lib/formatters";
import styles from "../../styles/WorkflowCaseDetail.module.css";

const DECISION_CONFIG = {
  STORE_SUPERVISOR: { stage: "supervisor", statuses: ["WAITING_SUPERVISOR_REPAIR_APPROVAL", "SUPERVISOR_REPAIR_REVIEW_REQUIRED"], permission: "warranty.replacement_approve", approveLabel: "Duyệt và chuyển bàn giao Warehouse" },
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
  const [serialNumber, setSerialNumber] = useState(row.actualSerialNumber || row.serialNumber || row.productSerial?.serialNumber || "");
  const [repairResult, setRepairResult] = useState("");
  const [actualRepairCost, setActualRepairCost] = useState("");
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
      <span>Đơn vị sửa chữa: <strong>{record.externalRepairUnitName || "Dịch vụ sửa chữa mock"}</strong></span>
      <span>Serial đang xử lý: <strong>{row.actualSerialNumber || row.serialNumber || row.productSerial?.serialNumber || "Chưa ghi nhận"}</strong></span>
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
      <label>Quét hoặc nhập serial bàn giao<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} /></label>
      <label>Ghi chú bàn giao cho Warehouse<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !serialNumber.trim()} onClick={() => execute(() => workflowApi.handoverExternalRepairToWarehouse(row.id, { serialNumber: serialNumber.trim(), note: note || undefined }), `Đã bàn giao robot serial ${serialNumber.trim()} cho Warehouse.`)}>Đối chiếu serial và bàn giao</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_WAREHOUSE_EXTERNAL_RECEIPT" && !record.warehouseReceivedAt && can("warranty.supplier_dispatch") ? <>
      <label>Quét hoặc nhập serial nhận từ Technical<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} /></label>
      <label>Ghi chú tiếp nhận<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !serialNumber.trim()} onClick={() => execute(() => workflowApi.receiveExternalRepairAtWarehouse(row.id, { serialNumber: serialNumber.trim(), note: note || undefined }), `Kho đã nhận đúng robot serial ${serialNumber.trim()}.`)}>Đối chiếu serial và nhận vào kho</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_WAREHOUSE_EXTERNAL_SEND" && can("warranty.supplier_dispatch") ? <>
      <label>Đơn vị sửa chữa mock<input value={record.externalRepairUnitName || "Dịch vụ sửa chữa mock"} disabled /></label>
      <label>Quét hoặc nhập serial gửi đi<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} /></label>
      <label>Ngày gửi<input type="datetime-local" value={sentDate} onChange={(event) => setSentDate(event.target.value)} /></label>
      <label>Ghi chú bàn giao<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !serialNumber.trim()} onClick={() => execute(() => workflowApi.sendExternalRepair(row.id, { serialNumber: serialNumber.trim(), sentExternalAt: sentDate ? new Date(sentDate).toISOString() : undefined, note: note || undefined }), `Đã gửi robot serial ${serialNumber.trim()} đến đơn vị sửa chữa mock.`)}>Đối chiếu serial và gửi đi sửa</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_EXTERNAL_REPAIR" && can("warranty.supplier_dispatch") ? <>
      <label>Quét hoặc nhập serial máy nhận về<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} /></label>
      <label>Kết quả sửa chữa<textarea value={repairResult} onChange={(event) => setRepairResult(event.target.value)} /></label>
      <label>Chi phí thực tế<input type="number" min="0" value={actualRepairCost} onChange={(event) => setActualRepairCost(event.target.value)} /></label>
      <label>Ghi chú nhận về<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !serialNumber.trim() || repairResult.trim().length < 3} onClick={() => execute(() => workflowApi.returnExternalRepair(row.id, { serialNumber: serialNumber.trim(), externalRepairResult: repairResult.trim(), actualRepairCost: actualRepairCost === "" ? undefined : Number(actualRepairCost), note: note || undefined }), `Đã nhận về đúng robot serial ${serialNumber.trim()}.`)}>Đối chiếu serial và nhận máy về</button></div>
    </> : null}

    {role === "WAREHOUSE_STAFF" && row.status === "WAITING_CUSTOMER_PICKUP" && can("warranty.supplier_dispatch") ? <>
      <label>Quét hoặc nhập serial trước khi giao khách<input value={serialNumber} onChange={(event) => setSerialNumber(event.target.value)} /></label>
      <label>Ghi chú bàn giao khách<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}><button type="button" disabled={busy || !serialNumber.trim()} onClick={() => execute(() => workflowApi.deliverExternalRepair(row.id, { serialNumber: serialNumber.trim(), note: note || undefined }), `Đã giao robot serial ${serialNumber.trim()} cho khách hàng.`)}>Đối chiếu serial và giao khách</button></div>
    </> : null}

  </section>;
}
