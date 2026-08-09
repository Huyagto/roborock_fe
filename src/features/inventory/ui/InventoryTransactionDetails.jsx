import { X } from "lucide-react";
import { formatVnd } from "@/shared/lib/formatters";
import {
  getFaultyStatusLabel,
  getInventoryTransactionTypeLabel,
  getOnlineOrderStatusLabel,
  getPosOrderStatusLabel,
  getStocktakingStatusLabel,
  getTransferStatusLabel,
  getWorkflowStatusLabel,
} from "@/shared/lib/operationalStatusLabels";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";
import { getPaymentMethodLabel } from "@/features/inventory/logic/outboundOrderPresentation";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

function warehouseLabel(warehouse) {
  if (!warehouse) return "-";
  return [warehouse.branch?.name, warehouse.name].filter(Boolean).join(" / ") || "-";
}

function transferEvidence(row) {
  const expectedType = row.type === "TRANSFER_OUT"
    ? "DISPATCH"
    : row.type === "TRANSFER_IN"
      ? "RECEIPT"
      : "";
  const productId = String(row.product?.id || "");

  return (row.transferRequest?.movements || [])
    .filter((movement) => !expectedType || movement.type === expectedType)
    .filter((movement) => (
      !movement.items?.length
      || movement.items.some((item) => String(item.productId) === productId)
    ))
    .filter((movement) => movement.evidenceUrl)
    .map((movement) => ({
      id: movement.id,
      url: movement.evidenceUrl,
      type: movement.type,
      createdAt: movement.createdAt,
    }));
}

function getEvidence(row) {
  if (row.importReceipt?.evidence?.length) return row.importReceipt.evidence;
  if (row.transferRequest) return transferEvidence(row);
  if (row.posOrder?.outboundEvidenceUrl) {
    return [{ id: `pos-${row.posOrder.id}`, url: row.posOrder.outboundEvidenceUrl }];
  }
  if (row.onlineOrder?.outboundEvidenceUrl) {
    return [{ id: `online-${row.onlineOrder.id}`, url: row.onlineOrder.outboundEvidenceUrl }];
  }
  return [];
}

function sourceDetails(row, dateTime) {
  if (row.importReceipt) {
    const receipt = row.importReceipt;
    return {
      title: "Phiếu nhập từ nhà cung cấp",
      reference: receipt.receiptCode || `Phiếu #${receipt.id}`,
      status: getWorkflowStatusLabel(receipt.status),
      note: receipt.note,
      facts: [
        ["Nhà cung cấp", receipt.supplier?.name || "-"],
        ["Hóa đơn nhà cung cấp", receipt.supplierInvoiceNumber || "-"],
        ["Nhận hàng lúc", dateTime(receipt.receivedAt)],
        ["Cập nhật tồn lúc", dateTime(receipt.postedAt)],
      ],
    };
  }

  if (row.transferRequest) {
    const transfer = row.transferRequest;
    return {
      title: "Phiếu điều chuyển kho",
      reference: `Điều chuyển #${transfer.id}`,
      status: getTransferStatusLabel(transfer.status),
      note: transfer.note,
      facts: [
        ["Kho xuất", warehouseLabel(transfer.fromWarehouse)],
        ["Kho nhận", warehouseLabel(transfer.toWarehouse)],
        ["Xuất kho lúc", dateTime(transfer.dispatchedAt)],
        ["Nhận kho lúc", dateTime(transfer.receivedAt)],
      ],
    };
  }

  if (row.posOrder) {
    const order = row.posOrder;
    return {
      title: "Đơn bán tại POS",
      reference: `Đơn POS #${order.id}`,
      status: getPosOrderStatusLabel(order.status),
      note: order.note,
      facts: [
        ["Phương thức thanh toán", getPaymentMethodLabel(order.paymentMethod)],
        ["Tổng tiền đơn", formatVnd(order.totalAmount, { separator: " " })],
        ["Tạo đơn lúc", dateTime(order.createdAt)],
      ],
    };
  }

  if (row.onlineOrder) {
    const order = row.onlineOrder;
    return {
      title: "Đơn hàng trực tuyến",
      reference: order.code || `Đơn online #${order.id}`,
      status: getOnlineOrderStatusLabel(order.status),
      note: order.note,
      facts: [
        ["Phương thức thanh toán", getPaymentMethodLabel(order.paymentMethod)],
        ["Tổng tiền đơn", formatVnd(order.totalAmount, { separator: " " })],
        ["Tạo đơn lúc", dateTime(order.createdAt)],
      ],
    };
  }

  if (row.faultyProduct) {
    const faulty = row.faultyProduct;
    return {
      title: "Hồ sơ hàng lỗi",
      reference: `Hàng lỗi #${faulty.id}`,
      status: getFaultyStatusLabel(faulty.status),
      note: faulty.reason,
      facts: [
        ["Mã thiết bị / serial", faulty.serialNumber || "Không có"],
        ["Quyền sở hữu", faulty.ownership === "CUSTOMER" ? "Khách hàng" : "Công ty"],
        ["Ghi nhận lúc", dateTime(faulty.createdAt)],
      ],
    };
  }

  if (row.stocktaking) {
    const stocktaking = row.stocktaking;
    return {
      title: "Phiếu kiểm kê",
      reference: `Kiểm kê #${stocktaking.id}`,
      status: getStocktakingStatusLabel(stocktaking.status),
      note: stocktaking.note,
      facts: [
        ["Tạo phiếu lúc", dateTime(stocktaking.createdAt)],
        ["Xác nhận lúc", dateTime(stocktaking.confirmedAt)],
        ["Cập nhật tồn lúc", dateTime(stocktaking.postedAt)],
      ],
    };
  }

  return {
    title: "Biến động kho nội bộ",
    reference: `Giao dịch #${row.id}`,
    status: "Đã ghi nhận",
    note: "",
    facts: [],
  };
}

function DetailCell({ label, value, secondary }) {
  return (
    <div className={styles.inventoryTransactionDetailCell}>
      <span>{label}</span>
      <strong>{value || "-"}</strong>
      {secondary ? <p>{secondary}</p> : null}
    </div>
  );
}

export default function InventoryTransactionDetails({ row, dateTime, onClose }) {
  const source = sourceDetails(row, dateTime);
  const evidence = getEvidence(row);
  const actorSecondary = [row.creator?.email, row.creator?.role?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className={styles.inventoryTransactionDetail} aria-label={`Chi tiết giao dịch kho #${row.id}`}>
      <div className={styles.inventoryTransactionDetailHeader}>
        <div>
          <span>Giao dịch kho #{row.id}</span>
          <h3>{getInventoryTransactionTypeLabel(row.type)}</h3>
          <p>{source.reference}</p>
        </div>
        <button type="button" onClick={onClose} title="Đóng chi tiết" aria-label="Đóng chi tiết giao dịch">
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.inventoryTransactionDetailGrid}>
        <DetailCell label="Sản phẩm" value={row.product?.name} secondary={row.product?.sku} />
        <DetailCell label="Số lượng" value={row.quantity} secondary={getInventoryTransactionTypeLabel(row.type)} />
        <DetailCell label="Thời gian" value={dateTime(row.createdAt)} />
        <DetailCell label="Kho ghi nhận" value={warehouseLabel(row.warehouse)} />
        <DetailCell label="Người thực hiện" value={row.creator?.fullName || "Không rõ"} secondary={actorSecondary} />
        <DetailCell label="Trạng thái chứng từ" value={source.status} secondary={source.title} />
      </div>

      <div className={styles.inventoryTransactionSourceSection}>
        <div>
          <span>Chứng từ nguồn</span>
          <strong>{source.reference}</strong>
        </div>
        {source.facts.length ? (
          <div className={styles.inventoryTransactionFacts}>
            {source.facts.map(([label, value]) => (
              <DetailCell key={label} label={label} value={value} />
            ))}
          </div>
        ) : null}
        <div className={styles.inventoryTransactionNote}>
          <span>Ghi chú / lý do</span>
          <p>{source.note || "Không có ghi chú"}</p>
        </div>
      </div>

      <div className={styles.inventoryTransactionEvidence}>
        {evidence.length ? (
          <InventoryEvidenceInput
            allowUpload={false}
            existingEvidence={evidence}
            label="Ảnh minh chứng của giao dịch"
          />
        ) : (
          <div className={styles.inventoryTransactionNoEvidence}>
            <strong>Chưa có ảnh minh chứng</strong>
            <p>Giao dịch cũ hoặc loại biến động này chưa lưu ảnh minh chứng.</p>
          </div>
        )}
      </div>
    </section>
  );
}
