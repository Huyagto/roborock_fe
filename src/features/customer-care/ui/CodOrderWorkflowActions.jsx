import { useMemo, useState } from "react";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";

function nonNegativeNumber(value) {
  return Math.max(0, Number(value || 0));
}

export default function CodOrderWorkflowActions({ order, mode, loading, money, onUpdate }) {
  const [failureReason, setFailureReason] = useState(order?.deliveryFailureReason || "");
  const [outboundCost, setOutboundCost] = useState(() => nonNegativeNumber(order?.outboundShippingCost));
  const [returnCost, setReturnCost] = useState(() => nonNegativeNumber(order?.returnShippingCost));
  const [decisionNote, setDecisionNote] = useState("");
  const deposit = nonNegativeNumber(order?.depositAmount);
  const suggestedForfeit = useMemo(
    () => Math.min(deposit, nonNegativeNumber(outboundCost) + nonNegativeNumber(returnCost)),
    [deposit, outboundCost, returnCost],
  );
  const [forfeitedOverride, setForfeitedOverride] = useState(null);
  const forfeitedAmount = forfeitedOverride ?? suggestedForfeit;

  if (!order || order.paymentMethod !== "COD") return null;

  if (mode === "service" && order.status === "SHIPPING") {
    return (
      <fieldset className={`${styles.auditLogDetailBlock} ${styles.codWorkflowPanel}`}>
        <legend>Ghi nhận giao COD thất bại</legend>
        <div className={styles.formGrid}>
          <label className={styles.fullSpan}>Lý do khách không nhận hàng
            <textarea value={failureReason} onChange={(event) => setFailureReason(event.target.value)} required minLength={3} />
          </label>
          <label>Phí giao đi
            <input type="number" min="0" step="1000" value={outboundCost} onChange={(event) => setOutboundCost(event.target.value)} />
          </label>
          <label>Phí hoàn dự kiến
            <input type="number" min="0" step="1000" value={returnCost} onChange={(event) => setReturnCost(event.target.value)} />
          </label>
        </div>
        <button type="button" disabled={loading || failureReason.trim().length < 3} onClick={() => onUpdate(order.id, "DELIVERY_FAILED", {
          failureReason: failureReason.trim(),
          outboundShippingCost: nonNegativeNumber(outboundCost),
          returnShippingCost: nonNegativeNumber(returnCost),
        })}>Xác nhận giao thất bại</button>
      </fieldset>
    );
  }

  if (mode === "service" && order.status === "DELIVERY_FAILED") {
    return <button type="button" disabled={loading} onClick={() => onUpdate(order.id, "RETURNING_TO_WAREHOUSE")}>Yêu cầu hoàn hàng về kho</button>;
  }

  if (mode === "warehouse" && order.status === "RETURNING_TO_WAREHOUSE") {
    return <button type="button" disabled={loading} onClick={() => onUpdate(order.id, "RETURNED_TO_WAREHOUSE")}>Xác nhận kho đã nhận hàng hoàn</button>;
  }

  if (mode === "warehouse" && order.status === "RETURNED_TO_WAREHOUSE") {
    return <button type="button" disabled={loading} onClick={() => onUpdate(order.id, "DEPOSIT_REVIEW")}>Chuyển Supervisor xử lý tiền cọc</button>;
  }

  if (mode === "supervisor" && order.status === "DEPOSIT_REVIEW") {
    const refundedAmount = Math.max(0, deposit - nonNegativeNumber(forfeitedAmount));
    return (
      <fieldset className={`${styles.auditLogDetailBlock} ${styles.codWorkflowPanel}`}>
        <legend>Quyết định tiền cọc COD</legend>
        <p>Lý do: {order.deliveryFailureReason || "-"}</p>
        <p>Phí giao đi: {money(order.outboundShippingCost)} đ · Phí hoàn: {money(order.returnShippingCost)} đ</p>
        <div className={styles.formGrid}>
          <label>Khấu trừ từ cọc
            <input type="number" min="0" max={deposit} step="1000" value={forfeitedAmount} onChange={(event) => setForfeitedOverride(Math.min(deposit, nonNegativeNumber(event.target.value)))} />
          </label>
          <label>Hoàn lại khách
            <input value={`${money(refundedAmount)} đ`} readOnly />
          </label>
          <label className={styles.fullSpan}>Lý do quyết định
            <textarea value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} required minLength={3} />
          </label>
        </div>
        <button type="button" className={styles.codDecisionButton} disabled={loading || decisionNote.trim().length < 3} onClick={() => onUpdate(order.id, "CANCELLED", {
          depositForfeitedAmount: nonNegativeNumber(forfeitedAmount),
          depositRefundedAmount: refundedAmount,
          decisionNote: decisionNote.trim(),
        })}>Duyệt quyết toán cọc</button>
      </fieldset>
    );
  }

  return null;
}
