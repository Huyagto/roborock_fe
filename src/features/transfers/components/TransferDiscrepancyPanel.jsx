"use client";
import { useState } from "react";
import { transfersGateway } from "@/features/transfers/logic/api/transfersGateway";
import { AdminEmptyState } from "@/shared/ui/admin/AdminLayout";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

export default function TransferDiscrepancyPanel({ transfers, isOperations, loading, showEmpty = false }) {
  const [drafts, setDrafts] = useState({});
  const [closed, setClosed] = useState(new Set());
  const cases = transfers.flatMap((transfer) => (transfer.discrepancies || []).filter((item) => item.status === "OPEN" && !closed.has(item.id)).map((item) => ({ transfer, item })));
  if (!isOperations) return null;
  if (!cases.length) return showEmpty ? (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Chênh lệch chuyển kho</h2>
          <p>Các phiếu thiếu hoặc hư hỏng khi nhận hàng sẽ xuất hiện tại đây để Operations xử lý.</p>
        </div>
      </div>
      <AdminEmptyState>Không có chênh lệch chuyển kho đang chờ xử lý.</AdminEmptyState>
    </section>
  ) : null;
  function update(id, field, value) { setDrafts((current) => ({ ...current, [id]: { type: "WRITE_OFF_LOSS", note: "", quantities: {}, ...current[id], [field]: value } })); }
  function quantityFor(discrepancyId, productId, fallback) { const value = drafts[discrepancyId]?.quantities?.[productId]; return value === undefined ? fallback : value; }
  function updateQuantity(discrepancyId, productId, quantity) { setDrafts((current) => ({ ...current, [discrepancyId]: { type: "WRITE_OFF_LOSS", note: "", quantities: {}, ...current[discrepancyId], quantities: { ...current[discrepancyId]?.quantities, [productId]: quantity } } })); }
  async function resolve(transfer, discrepancy) {
    const draft = drafts[discrepancy.id] || {};
    const items = (transfer.items || []).filter((line) => Number(line.missingQuantity) > 0).map((line) => { const productId = line.product?.id || line.productId; return { productId, quantity: Number(quantityFor(discrepancy.id, productId, line.missingQuantity)) }; });
    await transfersGateway.resolveDiscrepancy(transfer.id, discrepancy.id, { resolutionType: draft.type || "WRITE_OFF_LOSS", resolution: draft.note, items });
    setClosed((current) => new Set(current).add(discrepancy.id));
  }
  return <section className={styles.panel}><div className={styles.panelHeader}><div><h2>Chênh lệch cần Ops xử lý</h2><p>Chọn bút toán và số lượng thực tế cho từng mặt hàng thiếu.</p></div></div>{cases.map(({ transfer, item }) => <div key={item.id} className={styles.formGrid}><label>Phương án<select value={drafts[item.id]?.type || "WRITE_OFF_LOSS"} onChange={(event) => update(item.id, "type", event.target.value)}><option value="WRITE_OFF_LOSS">Ghi nhận thất thoát</option><option value="RECEIVE_FOUND">Tìm thấy, nhập kho đích</option><option value="RETURN_TO_SOURCE">Trả về kho nguồn</option></select></label>{(transfer.items || []).filter((line) => Number(line.missingQuantity) > 0).map((line) => { const productId = line.product?.id || line.productId; return <label key={line.id}>{line.product?.name || `#${productId}`}<input type="number" min="1" max={line.missingQuantity} value={quantityFor(item.id, productId, line.missingQuantity)} onChange={(event) => updateQuantity(item.id, productId, Number(event.target.value))} /></label>; })}<label className={styles.fullSpan}>Kết luận<textarea value={drafts[item.id]?.note || ""} onChange={(event) => update(item.id, "note", event.target.value)} /></label><div className={styles.formActions}><button type="button" disabled={loading || !(drafts[item.id]?.note || "").trim()} onClick={() => resolve(transfer, item)}>Đóng chênh lệch</button></div></div>)}</section>;
}
