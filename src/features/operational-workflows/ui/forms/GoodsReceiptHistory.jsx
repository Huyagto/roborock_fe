import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";

export default function GoodsReceiptHistory({ receipts = [] }) {
  if (!receipts.length) return null;
  return (
    <section>
      <h4>Phiếu nhận từ nhà cung cấp</h4>
      {receipts.map((receipt) => (
        <article key={receipt.id}>
          <strong>
            {receipt.receiptCode || `GR-${receipt.id}`} ·{" "}
            {receipt.status === "DRAFT"
              ? "Chờ Warehouse xác nhận"
              : getWorkflowStatusLabel(receipt.status)}
          </strong>
          {receipt.note ? <p>Ghi chú / lý do: {receipt.note}</p> : null}
          <ul>
            {(receipt.items || []).map((item) => (
              <li key={item.id}>
                {item.product?.name || `Sản phẩm #${item.productId}`}: số
                lượng {item.quantity}
              </li>
            ))}
          </ul>
          {(receipt.evidence || []).length ? (
            <InventoryEvidenceInput
              allowUpload={false}
              label="Ảnh minh chứng nhận hàng"
              existingEvidence={receipt.evidence}
            />
          ) : null}
        </article>
      ))}
    </section>
  );
}
