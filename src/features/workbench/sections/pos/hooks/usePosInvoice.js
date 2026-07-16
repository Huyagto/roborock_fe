import { useCallback } from "react";
import { getCustomerLabel, money } from "@/features/workbench/domain/workbenchPublicApi";

export default function usePosInvoice({ branches, setError }) {
  const printInvoice = useCallback((order) => {
    if (!order || typeof window === "undefined") return;
    const popup = window.open("", "_blank", "width=820,height=920");
    if (!popup) {
      setError("Trình duyệt đang chặn cửa sổ in hóa đơn.");
      return;
    }
    const rows = (order.items || []).map((item) => `<tr><td>${item.product?.name || "-"}</td><td>${item.quantity}</td><td>${money(item.price)} đ</td><td>${money(Number(item.price || 0) * Number(item.quantity || 0))} đ</td></tr>`).join("");
    popup.document.write(`<html lang="vi"><head><title>Hóa đơn POS #${order.id}</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111827}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border-bottom:1px solid #e5e7eb;padding:8px;text-align:left;font-size:13px}h1,h2,p{margin:0 0 8px}</style></head><body><h1>RoboPremium POS</h1><p>Hóa đơn #${order.id}</p><p>Khách hàng: ${getCustomerLabel(order.customer)}</p><p>Chi nhánh: ${order.branch?.name || branches[0]?.name || "-"}</p><p>Thanh toán: ${order.paymentMethod || "-"}</p><table><thead><tr><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>${rows}</tbody></table><h2>Tổng thanh toán: ${money(order.totalAmount || 0)} đ</h2></body></html>`);
    popup.document.close();
    popup.focus();
    popup.print();
  }, [branches, setError]);

  const exportInvoice = useCallback((order) => {
    if (!order || typeof window === "undefined") return;
    const lines = [`Hóa đơn POS #${order.id}`, `Khách hàng: ${getCustomerLabel(order.customer)}`, `Thanh toán: ${order.paymentMethod || "-"}`, "", ...(order.items || []).map((item) => `${item.product?.name || "-"} | SL ${item.quantity} | ${money(item.price)} đ`), "", `Tổng thanh toán: ${money(order.totalAmount || 0)} đ`];
    const href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = href;
    link.download = `hoa-don-pos-${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(href);
  }, []);

  return { printInvoice, exportInvoice };
}

