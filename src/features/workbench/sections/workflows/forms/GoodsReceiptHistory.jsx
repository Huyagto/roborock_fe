export default function GoodsReceiptHistory({ receipts = [] }) {
  if (!receipts.length) return null;
  return <section><h4>Phiếu nhận đã tạo</h4>{receipts.map((receipt) => <article key={receipt.id}><strong>{receipt.receiptCode || `GR-${receipt.id}`} · {receipt.status}</strong><p>Hóa đơn: {receipt.supplierInvoiceNumber || "—"} · Phí vận chuyển: {Number(receipt.shippingCost || 0).toLocaleString("vi-VN")}</p><ul>{(receipt.items || []).map((item) => <li key={item.id}>{item.product?.name || `Sản phẩm #${item.productId}`}: nhận {item.quantity}, chấp nhận {item.acceptedQuantity || 0}, lô {item.lotNumber || "—"}, landed cost {Number(item.landedUnitCost || item.importPrice || 0).toLocaleString("vi-VN")}</li>)}</ul></article>)}</section>;
}
