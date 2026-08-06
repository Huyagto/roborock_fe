const PAYMENT_METHOD_LABELS = Object.freeze({
  CASH: "Tiền mặt",
  CARD: "Thẻ",
  BANK_TRANSFER: "Chuyển khoản ngân hàng",
  MOMO: "MoMo",
  ZALOPAY: "ZaloPay",
  VNPAY: "VNPAY",
  COD: "Thanh toán khi nhận hàng (COD)",
});

const PAYMENT_STATUS_LABELS = Object.freeze({
  PENDING: "Chưa thanh toán",
  PROCESSING: "Đang xử lý thanh toán",
  SUCCEEDED: "Đã thanh toán",
  FAILED: "Thanh toán thất bại",
  CANCELLED: "Đã hủy thanh toán",
  PARTIALLY_REFUNDED: "Đã hoàn tiền một phần",
  REFUNDED: "Đã hoàn tiền",
});

const DEPOSIT_STATUS_LABELS = Object.freeze({
  NOT_REQUIRED: "Không yêu cầu đặt cọc",
  AWAITING_PAYMENT: "Chờ thanh toán cọc",
  PAID: "Đã thanh toán cọc",
  REVIEW_REQUIRED: "Chờ xử lý tiền cọc",
  PARTIALLY_REFUNDED: "Đã hoàn một phần tiền cọc",
  REFUNDED: "Đã hoàn tiền cọc",
  FORFEITED: "Đã khấu trừ tiền cọc",
});

const SETTLED_PAYMENT_STATUSES = new Set([
  "SUCCEEDED",
  "PARTIALLY_REFUNDED",
  "REFUNDED",
]);

const PAID_DEPOSIT_STATUSES = new Set([
  "PAID",
  "REVIEW_REQUIRED",
  "PARTIALLY_REFUNDED",
  "REFUNDED",
  "FORFEITED",
]);

function nonNegativeNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

function normalize(value) {
  return String(value || "").trim().toUpperCase();
}

function isSettledPayment(payment) {
  return SETTLED_PAYMENT_STATUSES.has(normalize(payment?.status));
}

function sumSettledPayments(payments, purpose) {
  return payments
    .filter(
      (payment) =>
        normalize(payment?.purpose) === purpose && isSettledPayment(payment),
    )
    .reduce((sum, payment) => sum + nonNegativeNumber(payment?.amount), 0);
}

export function getPaymentMethodLabel(method) {
  const normalized = normalize(method);
  return PAYMENT_METHOD_LABELS[normalized] || method || "Chưa cập nhật";
}

export function getPaymentStatusLabel(status) {
  const normalized = normalize(status);
  return PAYMENT_STATUS_LABELS[normalized] || status || "Chưa cập nhật";
}

export function getOrderPaymentSummary(order) {
  const payments = Array.isArray(order?.payments) ? order.payments : [];
  const paymentMethod = normalize(order?.paymentMethod);
  const depositStatus = normalize(order?.depositStatus);
  const isCod = paymentMethod === "COD";
  const totalAmount = nonNegativeNumber(order?.totalAmount);
  const requiredDepositAmount = nonNegativeNumber(order?.depositAmount);
  const settledDepositPayments = payments.filter((payment) => {
    if (!isSettledPayment(payment)) return false;
    const purpose = normalize(payment?.purpose);
    if (purpose === "COD_DEPOSIT") return true;
    return isCod && !purpose && normalize(payment?.method) !== "COD";
  });
  const recordedDepositPaid = settledDepositPayments.reduce(
    (sum, payment) => sum + nonNegativeNumber(payment?.amount),
    0,
  );
  const paidDepositAmount = recordedDepositPaid > 0
    ? recordedDepositPaid
    : PAID_DEPOSIT_STATUSES.has(depositStatus)
      ? requiredDepositAmount
      : 0;
  const settledCodBalance = sumSettledPayments(payments, "COD_BALANCE");
  const calculatedCodAmountDue = Math.max(0, totalAmount - paidDepositAmount);
  const plannedCodAmountDue = paidDepositAmount > 0
    ? calculatedCodAmountDue
    : order?.codAmountDue == null
      ? Math.max(0, totalAmount - requiredDepositAmount)
      : nonNegativeNumber(order.codAmountDue);
  const codAmountDue = Math.max(0, plannedCodAmountDue - settledCodBalance);
  const settledSaleAmount = sumSettledPayments(payments, "SALE");
  const paidAmount = isCod
    ? paidDepositAmount + settledCodBalance
    : settledSaleAmount;
  const amountOutstanding = isCod
    ? codAmountDue
    : Math.max(0, totalAmount - paidAmount);
  const depositPayment = settledDepositPayments[0] || payments.find(
    (payment) => normalize(payment?.purpose) === "COD_DEPOSIT",
  );
  const primaryPayment = payments.find(isSettledPayment) || payments[0];
  const depositProvider = depositPayment?.method || order?.codDepositProvider;

  return {
    isCod,
    paymentMethod,
    paymentMethodLabel: getPaymentMethodLabel(paymentMethod),
    paymentStatusLabel: isCod
      ? DEPOSIT_STATUS_LABELS[depositStatus] || "Chưa cập nhật trạng thái cọc"
      : getPaymentStatusLabel(primaryPayment?.status),
    depositStatusLabel:
      DEPOSIT_STATUS_LABELS[depositStatus] || "Chưa cập nhật trạng thái cọc",
    depositProvider,
    depositProviderLabel: depositProvider
      ? getPaymentMethodLabel(depositProvider)
      : "Chưa cập nhật",
    requiredDepositAmount,
    paidDepositAmount,
    codAmountDue,
    paidAmount,
    amountOutstanding,
  };
}
