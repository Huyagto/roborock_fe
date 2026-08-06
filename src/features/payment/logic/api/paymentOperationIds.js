export const PAYMENT_OPERATION_IDS = Object.freeze({
  createCheckoutZaloPay: "payment.storefront.checkout.zalopay.create",
  createCheckoutVnpay: "payment.storefront.checkout.vnpay.create",
  getCheckoutAttempt: "payment.storefront.checkout.attempts.get",
  createZaloPay: "payment.storefront.zalopay.create",
  createVnpay: "payment.storefront.vnpay.create",
  verifyVnpayReturn: "payment.storefront.vnpay.return",
  reconcile: "payment.operations.reconcile",
  listReconciliationRuns: "payment.operations.reconciliationRuns.list",
});