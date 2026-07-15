import { getWorkflowStatusLabel, getWorkflowTypeLabel } from "@/features/workbench/domain/statusLabels";
import styles from "./WorkflowCaseDetail.module.css";

function compact(values) {
  return values.filter(Boolean).join(" · ");
}

function itemName(item, index) {
  return item.product?.name || item.productName || item.faultyProduct?.product?.name || `Mặt hàng ${index + 1}`;
}

const DOMAIN_LABELS = {
  shortages: "Thiếu hàng",
  purchaseOrders: "Đơn mua nhà cung cấp",
  afterSales: "Bảo hành / đổi trả",
  supplierReturns: "Trả hàng nhà cung cấp",
};

export default function WorkflowCaseSummary({ domain, row }) {
  const items = Array.isArray(row.items) && row.items.length
    ? row.items
    : row.product
      ? [{ product: row.product, quantity: row.requestedQuantity ?? row.quantity }]
      : [];
  const location = compact([
    row.warehouse?.branch?.name || row.branch?.name,
    row.warehouse?.name,
  ]);
  const partner = row.supplier?.name || row.customer?.fullName || row.customerName || "";
  const customerPhone = row.customer?.phone || "";
  const customerEmail = row.customer?.email || "";
  const requester = row.requester?.fullName || row.requestedByUser?.fullName || row.createdByUser?.fullName || "";
  const sourcing = row.sourcingDecision || row.sourcingSnapshot?.decision || "";
  const note = row.reason || row.note || row.description || "";

  return (
    <section className={styles.summary} aria-label="Thông tin ra quyết định">
      <div className={styles.summaryGrid}>
        <div><span>Loại hồ sơ</span><strong>{getWorkflowTypeLabel(row.type, DOMAIN_LABELS[domain] || "Hồ sơ nghiệp vụ")}</strong></div>
        <div><span>Trạng thái</span><strong>{getWorkflowStatusLabel(row.status)}</strong></div>
        {location ? <div><span>Phạm vi</span><strong>{location}</strong></div> : null}
        {partner ? <div><span>Đối tác / khách hàng</span><strong>{partner}</strong></div> : null}
        {customerPhone ? <div><span>Số điện thoại khách hàng</span><strong><a href={`tel:${customerPhone}`}>{customerPhone}</a></strong></div> : null}
        {customerEmail ? <div><span>Email khách hàng</span><strong><a href={`mailto:${customerEmail}`}>{customerEmail}</a></strong></div> : null}
        {requester ? <div><span>Người yêu cầu</span><strong>{requester}</strong></div> : null}
        {sourcing ? <div><span>Kết quả tìm nguồn</span><strong>{sourcing}</strong></div> : null}
      </div>

      {note ? <div className={styles.summaryNote}><span>Lý do / ghi chú</span><p>{note}</p></div> : null}

      {items.length ? (
        <div className={styles.summaryItems}>
          <span>Mặt hàng liên quan</span>
          {items.map((item, index) => (
            <div key={item.id || item.productId || item.faultyProductId || index}>
              <strong>{itemName(item, index)}</strong>
              <span>SKU: {item.product?.sku || item.sku || item.faultyProduct?.product?.sku || "-"}</span>
              <span>SL: {item.quantity ?? item.requestedQuantity ?? 0}</span>
            </div>
          ))}
        </div>
      ) : <p className={styles.summaryEmpty}>Hồ sơ chưa có mặt hàng chi tiết.</p>}
    </section>
  );
}
