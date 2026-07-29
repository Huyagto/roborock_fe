import { useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { WORKFLOW_ACTIONS } from "../../logic/model/workflowConfig";
import styles from "../../styles/WorkflowCaseDetail.module.css";

const settlementStatuses = ["SUPPLIER_RECEIVED", "PARTIALLY_SETTLED", "WAITING_SUPPLIER_RESOLUTION"];
const customActions = new Set(["ship", "settle", "receive-replacement"]);

function settledQuantity(item) {
  return (item.settlements || []).reduce((sum, row) => sum + Number(row.quantity), 0);
}

export default function SupplierReturnActionForm({ row, can, roleName, busy, execute }) {
  const [note, setNote] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingAction, setPendingAction] = useState("");
  const [settlements, setSettlements] = useState(() => Object.fromEntries((row.items || []).map((item) => [item.faultyProductId, { type: "CREDIT", quantity: Math.max(0, Number(item.quantity) - settledQuantity(item)), amount: "", referenceCode: "" }])));
  const replacementCommitments = (row.items || []).flatMap((item) => (item.settlements || []).filter((entry) => entry.type === "REPLACEMENT").map((entry) => ({ ...entry, productId: item.productId })));
  const [replacements, setReplacements] = useState(() => Object.fromEntries(replacementCommitments.map((entry) => [entry.id, Math.max(0, Number(entry.quantity) - Number(entry.replacementReceivedQuantity || 0))])));

  function updateSettlement(id, field, value) {
    setSettlements((current) => ({ ...current, [id]: { ...current[id], [field]: value } }));
  }

  async function runAction(action, body, successMessage) {
    setActionError("");
    setPendingAction(action);
    const result = await execute(
      () => workflowApi.updateSupplierReturn(row.id, action, body),
      successMessage,
    );
    if (result?.error) setActionError(result.error);
    setPendingAction("");
  }

  const settlementRows = (row.items || []).map((item) => ({ faultyProductId: item.faultyProductId, ...settlements[item.faultyProductId], quantity: Number(settlements[item.faultyProductId]?.quantity || 0), amount: Number(settlements[item.faultyProductId]?.amount || 0) })).filter((item) => item.quantity > 0);
  const replacementRows = replacementCommitments.map((entry) => ({ settlementId: entry.id, quantity: Number(replacements[entry.id] || 0) })).filter((entry) => entry.quantity > 0);
  const normalizedRole = String(roleName || "").trim().toUpperCase();
  const isOps = normalizedRole === "OPERATIONS_MANAGER";
  const isWarehouse = normalizedRole === "WAREHOUSE_STAFF";
  const genericActions = (WORKFLOW_ACTIONS.supplierReturns[row.status] || [])
    .filter(([, , permission, roles]) => can(permission) && (!roles?.length || roles.includes(normalizedRole)))
    .filter(([action]) => !customActions.has(action))
    .sort(([leftAction], [rightAction]) => Number(rightAction.includes("reject")) - Number(leftAction.includes("reject")));
  const canShip = row.status === "PACKED" && isWarehouse && can("supplier_return.ship");
  const canSettle = settlementStatuses.includes(row.status) && isOps && can("supplier_return.settle");
  const canReceiveReplacement = ["WAITING_SUPPLIER_RESOLUTION", "PARTIALLY_SETTLED"].includes(row.status)
    && isWarehouse
    && can("supplier_return.receive_replacement");
  const hasAvailableAction = genericActions.length > 0 || canShip || canSettle || canReceiveReplacement;

  if (!hasAvailableAction) return null;

  return (
    <section>
      <h4>Xử lý với nhà cung cấp</h4>

      {canSettle ? (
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
      {actionError ? <p className={styles.error} role="alert">{actionError}</p> : null}
      <div className={styles.actions}>
        {genericActions.map(([action, label]) => <button type="button" key={action} disabled={busy} onClick={() => runAction(action, { note: note || undefined }, `${label} thành công.`)}>{pendingAction === action ? (action === "pack" ? "Đang đóng gói..." : "Đang xử lý...") : label}</button>)}
        {canShip ? <button type="button" disabled={busy} onClick={() => runAction("ship", { note: note || undefined }, "Đã xác nhận xuất trả nhà cung cấp.")}>{pendingAction === "ship" ? "Đang xuất trả..." : "Xác nhận xuất trả"}</button> : null}
        {canSettle ? <button type="button" disabled={busy || !settlementRows.length} onClick={() => runAction("settle", { note, settlements: settlementRows }, "Đã ghi nhận đối soát nhà cung cấp.")}>{pendingAction === "settle" ? "Đang ghi nhận..." : "Ghi nhận đối soát"}</button> : null}
        {canReceiveReplacement ? <button type="button" disabled={busy || !replacementRows.length} onClick={() => runAction("receive-replacement", { note, replacements: replacementRows }, "Đã xác nhận nhận hàng đổi từ nhà cung cấp.")}>{pendingAction === "receive-replacement" ? "Đang xác nhận..." : "Xác nhận nhận hàng đổi"}</button> : null}
      </div>
    </section>
  );
}
