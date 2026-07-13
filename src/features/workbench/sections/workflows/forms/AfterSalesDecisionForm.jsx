import { useState } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import styles from "../WorkflowCaseDetail.module.css";

const rejectionReasons = [
  ["OUT_OF_WARRANTY", "Hết thời hạn bảo hành"], ["INVALID_PURCHASE_PROOF", "Chứng từ mua hàng không hợp lệ"],
  ["SEAL_DAMAGED", "Tem bảo hành bị mất hoặc rách"], ["UNAUTHORIZED_REPAIR", "Đã sửa chữa ngoài hệ thống"],
  ["NORMAL_WEAR", "Hao mòn tự nhiên"], ["CUSTOMER_DAMAGE", "Hư hỏng do người dùng"],
  ["SERIAL_INVALID", "Serial không hợp lệ"], ["EXTERNAL_CAUSE", "Tác động bên ngoài hoặc bất khả kháng"],
  ["MISUSE_OR_ENVIRONMENT", "Sử dụng sai hướng dẫn hoặc môi trường"], ["NON_VN_MARKET", "Không thuộc thị trường Việt Nam"],
  ["UNAUTHORIZED_ACCESSORY", "Phụ kiện hoặc phần mềm không chính hãng"], ["NO_FAULT_FOUND", "Không phát hiện lỗi"],
];

export default function AfterSalesDecisionForm({ row, can, busy, execute }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [rejectionReasonCode, setRejectionReasonCode] = useState("");
  const policy = row.policySnapshot || {};
  const canReject = ["SERVICE_REVIEWING", "INSPECTING"].includes(row.status) && can("after_sales.approve");
  return <section>
    <h4>Chính sách và quyết định</h4>
    <div className={styles.meta}><span>Bộ phận: <strong>{row.componentType || "MAIN_DEVICE"}</strong></span><span>Hạn đổi: <strong>{policy.exchangeExpiresAt ? new Date(policy.exchangeExpiresAt).toLocaleDateString("vi-VN") : "Không áp dụng"}</strong></span><span>Hạn bảo hành: <strong>{policy.warrantyExpiresAt ? new Date(policy.warrantyExpiresAt).toLocaleDateString("vi-VN") : "Cần thẩm định"}</strong></span></div>
    {row.type === "RETURN" ? <p className={styles.error}>Trả hàng/hoàn tiền không phải quyền mặc định trong chính sách nguồn và cần BOD phê duyệt ngoại lệ.</p> : null}
    {canReject ? <><label>Lý do từ chối<select value={rejectionReasonCode} onChange={(event) => setRejectionReasonCode(event.target.value)}><option value="">Chọn kết luận</option>{rejectionReasons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></> : null}
    <label>Ghi chú thẩm định<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
    {["RETURN_APPROVED", "EXCHANGE_APPROVED"].includes(row.status) ? <label>Số tiền hoặc chênh lệch<input type="number" min="0" value={amount} onChange={(event) => setAmount(event.target.value)} /></label> : null}
    <div className={styles.actions}>
      {canReject ? <button type="button" disabled={busy || !rejectionReasonCode || !note.trim()} onClick={() => execute(() => workbenchApi.updateAfterSalesCase(row.id, "reject", { rejectionReasonCode, note }))}>Từ chối có lý do</button> : null}
      {row.status === "RETURN_APPROVED" && can("after_sales.refund") ? <button type="button" disabled={busy || !amount} onClick={() => execute(() => workbenchApi.refundAfterSalesCase(row.id, { amount: Number(amount) }, crypto.randomUUID()))}>Hoàn tiền sandbox</button> : null}
      {row.status === "EXCHANGE_APPROVED" && can("after_sales.approve") ? <button type="button" disabled={busy} onClick={() => execute(() => workbenchApi.createAfterSalesReplacement(row.id, { priceDifference: Number(amount || 0), note }))}>Tạo đơn đổi</button> : null}
    </div>
  </section>;
}
