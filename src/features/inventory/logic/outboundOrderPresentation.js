const OUTBOUND_ORDER_VAT_RATE = 0.1;

const PAYMENT_METHOD_LABELS = Object.freeze({
  COD: "Thanh toán khi nhận hàng",
  CASH: "Tiền mặt",
  CARD: "Thẻ",
  BANK_TRANSFER: "Chuyển khoản ngân hàng",
  MOMO: "Ví MoMo",
  ZALOPAY: "ZaloPay",
  VNPAY: "VNPay",
});

const PAYMENT_STATUS_LABELS = Object.freeze({
  PENDING: "Chờ thanh toán",
  PROCESSING: "Đang xử lý",
  SUCCEEDED: "Đã thanh toán",
  FAILED: "Thanh toán thất bại",
  CANCELLED: "Đã hủy",
  PARTIALLY_REFUNDED: "Đã hoàn tiền một phần",
  REFUNDED: "Đã hoàn tiền",
});

function toNumber(value) {
  const parsed = Number(value || 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getOutboundOrderPricing(order) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const subtotal = items.reduce(
    (sum, item) => sum + toNumber(item?.price) * toNumber(item?.quantity),
    0,
  );
  const shippingFee = toNumber(order?.shippingFee);
  const hasRecordedTotal = order?.totalAmount != null;
  const recordedTotal = toNumber(order?.totalAmount);
  const explicitVat = order?.vat ?? order?.taxAmount;
  const recordedVat = Math.max(
    0,
    Math.round(recordedTotal - subtotal - shippingFee),
  );
  const vat = explicitVat == null
    ? hasRecordedTotal
      ? recordedVat
      : Math.round(subtotal * OUTBOUND_ORDER_VAT_RATE)
    : Math.max(0, toNumber(explicitVat));
  const total = hasRecordedTotal
    ? recordedTotal
    : subtotal + vat + shippingFee;

  return { subtotal, vat, shippingFee, total };
}

export function parseOrderShippingAddress(value) {
  const raw = String(value || "").trim();
  if (!raw) return { name: "", phone: "", email: "", address: "" };

  const parts = raw.split("|").map((part) => part.trim());
  if (parts.length < 4) {
    return { name: "", phone: "", email: "", address: raw };
  }

  const [name = "", phone = "", email = "", ...addressParts] = parts;
  return {
    name,
    phone,
    email,
    address: addressParts.join(" | "),
  };
}

export function getPaymentMethodLabel(method) {
  const normalized = String(method || "").toUpperCase();
  return PAYMENT_METHOD_LABELS[normalized] || method || "Chưa cập nhật";
}

export function getPaymentStatusLabel(status, method) {
  const normalized = String(status || "").toUpperCase();
  if (PAYMENT_STATUS_LABELS[normalized]) {
    return PAYMENT_STATUS_LABELS[normalized];
  }
  if (String(method || "").toUpperCase() === "COD") {
    return "Chờ thanh toán khi nhận hàng";
  }
  return "Chưa cập nhật";
}

export function getPrimaryOrderPayment(order) {
  const payments = Array.isArray(order?.payments) ? order.payments : [];
  return payments.find((payment) =>
    ["SUCCEEDED", "PARTIALLY_REFUNDED", "REFUNDED"].includes(
      String(payment?.status || "").toUpperCase(),
    ))
    || payments.find((payment) =>
      ["PROCESSING", "PENDING"].includes(
        String(payment?.status || "").toUpperCase(),
      ))
    || payments[0]
    || null;
}
