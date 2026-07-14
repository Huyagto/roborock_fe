import { useState } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import styles from "../WorkflowCaseDetail.module.css";

const settlementStatuses = ["SUPPLIER_RECEIVED", "PARTIALLY_SETTLED", "WAITING_SUPPLIER_RESOLUTION"];

function settledQuantity(item) {
  return (item.settlements || []).reduce((sum, row) => sum + Number(row.quantity), 0);
}

export default function SupplierReturnActionForm({ row, can, roleName, busy, execute }) {
  const [rma, setRma] = useState("");
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");
  const [settlements, setSettlements] = useState(() => Object.fromEntries((row.items || []).map((item) => [item.faultyProductId, { type: "CREDIT", quantity: Math.max(0, Number(item.quantity) - settledQuantity(item)), amount: "", referenceCode: "" }])));
  const replacementCommitments = (row.items || []).flatMap((item) => (item.settlements || []).filter((entry) => entry.type === "REPLACEMENT").map((entry) => ({ ...entry, productId: item.productId })));
  const [replacements, setReplacements] = useState(() => Object.fromEntries(replacementCommitments.map((entry) => [entry.id, Math.max(0, Number(entry.quantity) - Number(entry.replacementReceivedQuantity || 0))])));

  function updateSettlement(id, field, value) {
    setSettlements((current) => ({ ...current, [id]: { ...current[id], [field]: value } }));
  }

  const settlementRows = (row.items || []).map((item) => ({ faultyProductId: item.faultyProductId, ...settlements[item.faultyProductId], quantity: Number(settlements[item.faultyProductId]?.quantity || 0), amount: Number(settlements[item.faultyProductId]?.amount || 0) })).filter((item) => item.quantity > 0);
  const replacementRows = replacementCommitments.map((entry) => ({ settlementId: entry.id, quantity: Number(replacements[entry.id] || 0) })).filter((entry) => entry.quantity > 0);
  const normalizedRole = String(roleName || "").trim().toUpperCase();
  const isOps = normalizedRole === "OPERATIONS_MANAGER";
  const isWarehouse = normalizedRole === "WAREHOUSE_STAFF";

  return (
    <section>
      <h4>Xử lý với nhà cung cấp</h4>
      {row.status === "BOD_APPROVED" ? <label>Mã RMA<input value={rma} onChange={(event) => setRma(event.target.value)} /></label> : null}
      {row.status === "PACKED" ? <label>Mã vận chuyển<input value={tracking} onChange={(event) => setTracking(event.target.value)} /></label> : null}

      {settlementStatuses.includes(row.status) && isOps && can("supplier_return.settle") ? (
        <div className={styles.lines}>
          {(row.items || []).map((item) => {
            const value = settlements[item.faultyProductId];
            const remaining = Math.max(0, Number(item.quantity) - settledQuantity(item));
            if (!remaining) return null;
            return <div className={styles.line} key={item.id}>
              <strong>Sản phẩm #{item.productId} · chưa đối soát {remaining}</strong>
              <label>Hình thức<select value={value.type} onChange={(event) => updateSettlement(item.faultyProductId, "type", event.target.value)}><option value="CREDIT">Cấn trừ công nợ</option><option value="REFUND">Hoàn tiền</option><option value="REPLACEMENT">Đổi hàng</option></select></label>
              <label>Số lượng<input type="number" min="0" max={remaining} value={value.quantity} onChange={(event) => updateSettlement(item.faultyProductId, "quantity", event.target.value)} /></label>
              <label>Giá trị<input type="number" min="0" value={value.amount} onChange={(event) => updateSettlement(item.faultyProductId, "amount", event.target.value)} /></label>
              <label>Mã chứng từ<input value={value.referenceCode} onChange={(event) => updateSettlement(item.faultyProductId, "referenceCode", event.target.value)} /></label>
            </div>;
          })}
        </div>
      ) : null}

      {replacementCommitments.length ? <div className={styles.lines}>
        <h4>Cam kết đổi hàng</h4>
        {replacementCommitments.map((entry) => { const remaining = Math.max(0, Number(entry.quantity) - Number(entry.replacementReceivedQuantity || 0)); return <div className={styles.line} key={entry.id}><strong>Sản phẩm #{entry.productId} · còn chờ {remaining}</strong><span>{entry.referenceCode || "Chưa có mã chứng từ"}</span>{remaining && can("supplier_return.receive_replacement") ? <label>Số lượng thực nhận<input type="number" min="0" max={remaining} value={replacements[entry.id] || 0} onChange={(event) => setReplacements((current) => ({ ...current, [entry.id]: event.target.value }))} /></label> : <span>Đã nhận đủ</span>}</div>; })}
      </div> : null}

      <label>Ghi chú<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>
      <div className={styles.actions}>
        {row.status === "BOD_APPROVED" && isOps && can("supplier_return.ops_review") ? <button type="button" disabled={busy || !rma} onClick={() => execute(() => workbenchApi.updateSupplierReturn(row.id, "rma", { supplierRmaCode: rma, note }))}>Ghi nhận RMA</button> : null}
        {row.status === "PACKED" && isWarehouse && can("supplier_return.ship") ? <button type="button" disabled={busy || !tracking} onClick={() => execute(() => workbenchApi.updateSupplierReturn(row.id, "ship", { trackingNumber: tracking, note }))}>Xác nhận xuất trả</button> : null}
        {settlementStatuses.includes(row.status) && isOps && can("supplier_return.settle") ? <button type="button" disabled={busy || !settlementRows.length} onClick={() => execute(() => workbenchApi.updateSupplierReturn(row.id, "settle", { note, settlements: settlementRows }))}>Ghi nhận đối soát</button> : null}
        {["WAITING_SUPPLIER_RESOLUTION", "PARTIALLY_SETTLED"].includes(row.status) && isWarehouse && can("supplier_return.receive_replacement") ? <button type="button" disabled={busy || !replacementRows.length} onClick={() => execute(() => workbenchApi.updateSupplierReturn(row.id, "receive-replacement", { note, replacements: replacementRows }))}>Xác nhận nhận hàng đổi</button> : null}
      </div>
    </section>
  );
}
